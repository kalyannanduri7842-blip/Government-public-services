const EARTH_RADIUS_KM = 6371;

export interface GeoFenceCheck {
  readonly validCoordinates: boolean;
  readonly insideJurisdiction: boolean;
  readonly distanceKm: number;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Validates lat/lng bounds and verifies municipal service radius containment via Haversine distance.
 */
export function checkJurisdictionGeoFence(
  lat: number,
  lng: number,
  hubLat: number,
  hubLng: number,
  maxRadiusKm: number
): GeoFenceCheck {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || maxRadiusKm <= 0) {
    return { validCoordinates: false, insideJurisdiction: false, distanceKm: -1 };
  }
  const dLat = toRad(lat - hubLat);
  const dLng = toRad(lng - hubLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(hubLat)) * Math.cos(toRad(lat)) * Math.sin(dLng / 2) ** 2;
  const dist = Number((EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
  return { validCoordinates: true, insideJurisdiction: dist <= maxRadiusKm, distanceKm: dist };
}
