import React, { useMemo, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import { LocateFixed, MapPin } from 'lucide-react';
import type { PublicMapComplaintDto } from '../types/gov';

function pinColor(status: string) {
  if (status === 'RESOLVED' || status === 'CLOSED') return '#315B43';
  if (status === 'IN_PROGRESS' || status === 'ASSIGNED') return '#2563EB';
  if (status === 'REOPENED') return '#EA580C';
  return '#D97706';
}

export function makeGovPin(status: string) {
  const color = pinColor(status);
  return L.divIcon({
    className: 'bg-transparent border-0',
    html: `<div style="width:30px;height:38px;"><svg viewBox="0 0 30 38" width="30" height="38"><path d="M15 1C7.3 1 1 7.3 1 15c0 9.8 14 22 14 22s14-12.2 14-22C29 7.3 22.7 1 15 1z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg></div>`,
    iconSize: [30, 38],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
  });
}

const DraggablePin: React.FC<{ lat: number; lng: number; onChange: (la: number, ln: number) => void }> = ({ lat, lng, onChange }) => {
  const ref = useRef<L.Marker>(null);
  useMapEvents({
    click(e) {
      onChange(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  const handlers = useMemo(() => ({
    dragend() {
      const m = ref.current;
      if (m) {
        const p = m.getLatLng();
        onChange(Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6)));
      }
    },
  }), [onChange]);

  return <Marker draggable position={[lat, lng]} icon={makeGovPin('IN_PROGRESS')} ref={ref} eventHandlers={handlers} />;
};

export const ComplaintPinPicker: React.FC<{
  latitude: number;
  longitude: number;
  onCoordsChange: (lat: number, lng: number) => void;
}> = ({ latitude, longitude, onCoordsChange }) => {
  const locateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      onCoordsChange(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6)));
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#26352B] flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#315B43]" /> Click map or drag pin ({latitude.toFixed(5)}, {longitude.toFixed(5)})
        </span>
        <button
          type="button"
          onClick={locateMe}
          className="px-3 py-1.5 rounded-xl bg-[#DDEBDD] text-[#315B43] text-xs font-bold hover:bg-[#315B43] hover:text-white transition inline-flex items-center gap-1"
        >
          <LocateFixed className="w-3.5 h-3.5" /> Use Current Location
        </button>
      </div>
      <div className="h-64 rounded-2xl overflow-hidden border border-slate-200">
        <MapContainer center={[latitude, longitude]} zoom={13} className="w-full h-full">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <DraggablePin lat={latitude} lng={longitude} onChange={onCoordsChange} />
        </MapContainer>
      </div>
    </div>
  );
};

export const PublicComplaintsMap: React.FC<{
  complaints: PublicMapComplaintDto[];
  heightClass?: string;
}> = ({ complaints, heightClass = 'h-80' }) => {
  const center: [number, number] = complaints.length > 0
    ? [Number(complaints[0].latitude), Number(complaints[0].longitude)]
    : [12.9716, 77.5946];

  return (
    <div className={`rounded-2xl overflow-hidden border border-slate-200 ${heightClass}`}>
      <MapContainer center={center} zoom={12} className="w-full h-full">
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {complaints.map((c) => (
          <Marker
            key={c.id}
            position={[Number(c.latitude), Number(c.longitude)]}
            icon={makeGovPin(c.status)}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <div className="font-mono font-bold text-[#315B43]">{c.referenceNumber} · {c.category}</div>
                <div className="font-bold text-[#26352B]">{c.title}</div>
                <div className="text-slate-600">{c.city} · {c.status.replace(/_/g, ' ')}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
