import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  LogOut,
  MapPin,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { citizenApi, fetchAuthorizedBlobUrl, notificationsApi, publicApi } from '../services/api';
import type {
  AnnouncementDto,
  ApplicationDto,
  ComplaintDto,
  FeedbackDto,
  NotificationDto,
  ServiceDto,
  UserDto,
} from '../types/gov';
import { CivicConnectLogo, DemoDisclaimerBanner, NotificationBell, PriorityBadge, StatusBadge } from '../components/CivicUi';
import { ComplaintPinPicker } from '../components/GovMap';

type CitizenTab = 'overview' | 'services' | 'apply' | 'applications' | 'report' | 'complaints' | 'feedback' | 'notifications' | 'profile';

const COMPLAINT_CATEGORIES = [
  'Potholes',
  'Streetlights',
  'Water leakage',
  'Drainage',
  'Garbage collection',
  'Road damage',
  'Public sanitation',
  'Public safety infrastructure',
  'Other civic issues',
];

export const CitizenDashboardPage: React.FC<{
  user: UserDto;
  onUserChange: (u: UserDto) => void;
  onLogout: () => void;
}> = ({ user, onUserChange, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { serviceId: routeServiceId } = useParams();

  const initialTab: CitizenTab = location.pathname.includes('/apply/')
    ? 'apply'
    : location.pathname.includes('/report')
      ? 'report'
      : 'overview';
  const [tab, setTab] = useState<CitizenTab>(initialTab);

  const [services, setServices] = useState<ServiceDto[]>([]);
  const [apps, setApps] = useState<ApplicationDto[]>([]);
  const [complaints, setComplaints] = useState<ComplaintDto[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [avatarBlob, setAvatarBlob] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [err, setErr] = useState('');

  // Service Apply State
  const [selectedService, setSelectedService] = useState<ServiceDto | null>(null);
  const [serviceSearch, setServiceSearch] = useState('');
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [citizenNotes, setCitizenNotes] = useState('');
  const [appFiles, setAppFiles] = useState<Array<{ fileId: number; documentLabel: string; filename: string }>>([]);
  const [activeApp, setActiveApp] = useState<ApplicationDto | null>(null);
  const [missingDocLabel, setMissingDocLabel] = useState('Additional Requested Document');

  // Complaint State
  const [cmpForm, setCmpForm] = useState({
    category: 'Potholes', title: '', description: '', address: user.address, city: user.city,
    pinCode: user.pinCode, latitude: 12.97189, longitude: 77.64115, priority: 'HIGH',
  });
  const [cmpPhotoIds, setCmpPhotoIds] = useState<Array<{ id: number; name: string }>>([]);
  const [activeCmp, setActiveCmp] = useState<ComplaintDto | null>(null);
  const [reopenReason, setReopenReason] = useState('');

  // Feedback Modal / Inline
  const [fbDraft, setFbDraft] = useState<{ entityType: 'APPLICATION' | 'COMPLAINT'; entityId: number; ref: string } | null>(null);
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  // Profile
  const [profForm, setProfForm] = useState({
    fullName: user.fullName, mobileNumber: user.mobileNumber, address: user.address,
    city: user.city, stateName: user.stateName, pinCode: user.pinCode,
    preferredLanguage: user.preferredLanguage || 'English', occupation: user.occupation || '',
    emergencyContact: user.emergencyContact || '', notificationsEnabled: user.notificationsEnabled,
  });

  const loadAll = async () => {
    try {
      const [svcs, myApps, myCmps, myFbs, anns, notifs] = await Promise.all([
        publicApi.services(),
        citizenApi.myApplications(),
        citizenApi.myComplaints(),
        citizenApi.myFeedback(),
        publicApi.announcements(),
        notificationsApi.list(),
      ]);
      setServices(svcs);
      setApps(myApps);
      setComplaints(myCmps);
      setFeedbacks(myFbs);
      setAnnouncements(anns);
      setNotifications(notifs);
      if (routeServiceId) {
        const match = svcs.find((s) => String(s.id) === routeServiceId);
        if (match) { setSelectedService(match); setTab('apply'); }
      }
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (location.pathname.includes('/report')) setTab('report');
    if (routeServiceId && services.length > 0) {
      const m = services.find((s) => String(s.id) === routeServiceId);
      if (m) { setSelectedService(m); setTab('apply'); }
    }
  }, [location.pathname, routeServiceId, services.length]);

  useEffect(() => {
    if (user.profilePhotoUrl) {
      fetchAuthorizedBlobUrl(user.profilePhotoUrl).then(setAvatarBlob).catch(() => setAvatarBlob(null));
    } else {
      setAvatarBlob(null);
    }
  }, [user.profilePhotoUrl]);

  const notifyMsg = (m: string) => { setToast(m); setErr(''); setTimeout(() => setToast(''), 5000); };

  const stats = useMemo(() => ({
    totalApps: apps.length,
    pendingApps: apps.filter((a) => ['SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED'].includes(a.status)).length,
    approvedApps: apps.filter((a) => ['APPROVED', 'COMPLETED'].includes(a.status)).length,
    rejectedApps: apps.filter((a) => a.status === 'REJECTED').length,
    activeCmps: complaints.filter((c) => !['RESOLVED', 'CLOSED'].includes(c.status)).length,
  }), [apps, complaints]);

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    try {
      const ref = await citizenApi.uploadDocument(f);
      setAppFiles((prev) => [...prev, { fileId: ref.id, documentLabel: f.name, filename: ref.originalFilename }]);
      notifyMsg(`Uploaded ${ref.originalFilename} securely.`);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Document upload failed.');
    }
  };

  const handleSubmitApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setErr('');
    try {
      const created = await citizenApi.submitApplication({
        serviceId: selectedService.id,
        formData: formValues,
        citizenNotes,
        documentFiles: appFiles.map((a) => ({ fileId: a.fileId, documentLabel: a.documentLabel })),
      });
      setFormValues({});
      setCitizenNotes('');
      setAppFiles([]);
      setActiveApp(created);
      setTab('applications');
      notifyMsg(`Application ${created.referenceNumber} submitted!`);
      await loadAll();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Application submission failed.');
    }
  };

  const handleMissingDocUpload = async (e: React.ChangeEvent<HTMLInputElement>, appId: number) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    try {
      const fileRef = await citizenApi.uploadDocument(f);
      const updated = await citizenApi.addDocument(appId, { fileId: fileRef.id, documentLabel: missingDocLabel || f.name });
      setActiveApp(updated);
      notifyMsg('Requested document attached and Admin notified.');
      await loadAll();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Upload failed.');
    }
  };

  const handleUploadComplaintPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const list = await citizenApi.uploadComplaintPhotos(files);
      setCmpPhotoIds(list.map((x: any) => ({ id: x.id, name: x.originalFilename })));
      notifyMsg(`${list.length} photo(s) uploaded.`);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Photo upload failed.');
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const created = await citizenApi.createComplaint({
        ...cmpForm,
        photoFileIds: cmpPhotoIds.map((p) => p.id),
      });
      setCmpForm({ ...cmpForm, title: '', description: '' });
      setCmpPhotoIds([]);
      setActiveCmp(created);
      setTab('complaints');
      notifyMsg(`Civic complaint ${created.referenceNumber} reported!`);
      await loadAll();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Complaint submission failed.');
    }
  };

  const handlePrivateDownload = async (url: string, filename: string) => {
    try {
      const blobUrl = await fetchAuthorizedBlobUrl(url);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      a.click();
    } catch {
      setErr('Unable to download protected file.');
    }
  };

  const submitFeedbackForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbDraft) return;
    setErr('');
    try {
      await citizenApi.submitFeedback({
        entityType: fbDraft.entityType,
        entityId: fbDraft.entityId,
        rating: fbRating,
        comment: fbComment,
      });
      setFbDraft(null);
      setFbComment('');
      notifyMsg('Thank you! Feedback submitted.');
      await loadAll();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Feedback failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2] text-[#26352B]">
      <DemoDisclaimerBanner />
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#DDEBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/"><CivicConnectLogo /></Link>
          <div className="flex items-center gap-2.5">
            <NotificationBell
              onOpenNotification={(n) => {
                if (n.entityType === 'APPLICATION' && n.entityId) {
                  const found = apps.find((a) => a.id === n.entityId);
                  if (found) setActiveApp(found);
                  setTab('applications');
                } else if (n.entityType === 'COMPLAINT' && n.entityId) {
                  const found = complaints.find((c) => c.id === n.entityId);
                  if (found) setActiveCmp(found);
                  setTab('complaints');
                }
              }}
            />
            <button type="button" onClick={() => { onLogout(); navigate('/login'); }} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="p-6 rounded-3xl bg-[#315B43] text-[#FFFFFF] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#DDEBDD] text-[#315B43] flex items-center justify-center font-extrabold text-xl overflow-hidden shrink-0">
              {avatarBlob ? <img src={avatarBlob} alt={user.fullName} className="w-full h-full object-cover" /> : user.fullName[0]}
            </div>
            <div>
              <div className="text-xs text-[#DDEBDD]">Welcome back,</div>
              <h1 className="text-2xl font-extrabold">{user.fullName}</h1>
              <div className="text-xs text-[#DDEBDD]/90">{user.city}, {user.stateName} · {user.email}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: ClipboardList },
              { id: 'services', label: 'Services', icon: Search },
              { id: 'applications', label: `Applications (${apps.length})`, icon: FileText },
              { id: 'report', label: 'Report Issue (Map)', icon: PlusCircle },
              { id: 'complaints', label: `Complaints (${complaints.length})`, icon: MapPin },
              { id: 'feedback', label: 'Feedback', icon: Star },
              { id: 'notifications', label: `Alerts (${notifications.filter((n) => !n.read).length})`, icon: Bell },
              { id: 'profile', label: 'Profile', icon: UserIcon },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as CitizenTab)}
                className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  tab === t.id ? 'bg-[#FFFFFF] text-[#315B43]' : 'bg-[#26352B]/40 text-white hover:bg-[#26352B]/60'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {toast && <div className="p-3.5 rounded-2xl bg-[#DDEBDD] border border-[#315B43]/30 text-[#315B43] text-xs font-bold">{toast}</div>}
        {err && <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">{err}</div>}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Applications', val: stats.totalApps },
                { label: 'Pending Review', val: stats.pendingApps },
                { label: 'Approved / Done', val: stats.approvedApps },
                { label: 'Rejected', val: stats.rejectedApps },
                { label: 'Active Complaints', val: stats.activeCmps },
              ].map((k, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold">{k.label}</div>
                  <div className="text-3xl font-extrabold text-[#315B43] mt-1">{k.val}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-extrabold">Quick Actions &amp; Recent Requests</h2>
                  <button type="button" onClick={() => setTab('services')} className="px-3 py-1.5 rounded-xl bg-[#315B43] text-white text-xs font-bold">+ Apply Service</button>
                </div>
                {apps.slice(0, 4).map((a) => (
                  <div key={a.id} onClick={() => { setActiveApp(a); setTab('applications'); }} className="cursor-pointer p-3 rounded-xl border border-slate-200 hover:border-[#315B43] flex justify-between items-center text-xs">
                    <div>
                      <div className="font-mono font-bold text-[#315B43]">{a.referenceNumber}</div>
                      <div className="font-bold">{a.serviceName}</div>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
              <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-3">
                <h2 className="font-extrabold">Latest Government Advisories</h2>
                {announcements.slice(0, 4).map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-[#F8F8F2] border border-[#DDEBDD] text-xs">
                    <div className="font-bold text-[#26352B]">{a.title}</div>
                    <div className="text-slate-600 mt-0.5 line-clamp-2">{a.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] flex gap-3">
              <input type="text" value={serviceSearch} onChange={(e) => setServiceSearch(e.target.value)} placeholder="Search government service templates..." className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {services
                .filter((s) => !serviceSearch.trim() || s.name.toLowerCase().includes(serviceSearch.toLowerCase()) || s.category.toLowerCase().includes(serviceSearch.toLowerCase()))
                .map((s) => (
                  <div key={s.id} className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DDEBDD] text-[#315B43]">{s.departmentName}</span>
                      <h3 className="font-bold text-sm mt-2">{s.name}</h3>
                      <p className="text-xs text-slate-600 mt-1">{s.description}</p>
                      <div className="text-[11px] text-slate-500 mt-2">Docs: {s.requiredDocuments}</div>
                      <div className="text-[11px] text-[#315B43] font-bold mt-1">SLA: {s.processingDays} days · Fee: ₹{s.feeAmount}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setSelectedService(s); setFormValues({}); setAppFiles([]); setTab('apply'); }}
                      className="w-full py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold hover:bg-[#26352B]"
                    >
                      Apply Now
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {tab === 'apply' && selectedService && (
          <form onSubmit={handleSubmitApp} className="bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-6 sm:p-8 max-w-3xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DDEBDD] text-[#315B43]">{selectedService.departmentName} (Demo Template)</span>
                <h2 className="text-xl font-extrabold mt-1">{selectedService.name}</h2>
              </div>
              <button type="button" onClick={() => setTab('services')} className="text-xs font-bold text-[#315B43] underline">Change Service</button>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8F8F2] border border-[#DDEBDD] text-xs space-y-1">
              <div><strong>Eligibility:</strong> {selectedService.eligibilityRequirements}</div>
              <div><strong>Required Documents:</strong> {selectedService.requiredDocuments}</div>
            </div>
            <div className="space-y-3">
              {selectedService.formFields.map((f) => (
                <div key={f.id}>
                  <label className="block text-xs font-semibold mb-1">{f.fieldLabel} {f.required ? '*' : ''}</label>
                  {f.fieldType === 'SELECT' ? (
                    <select required={f.required} value={formValues[f.fieldKey] || ''} onChange={(e) => setFormValues({ ...formValues, [f.fieldKey]: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                      <option value="">-- Select --</option>
                      {(f.optionsCsv || '').split(',').map((opt) => <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>)}
                    </select>
                  ) : f.fieldType === 'TEXTAREA' ? (
                    <textarea required={f.required} rows={3} value={formValues[f.fieldKey] || ''} placeholder={f.placeholder || ''} onChange={(e) => setFormValues({ ...formValues, [f.fieldKey]: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  ) : (
                    <input type={f.fieldType === 'DATE' ? 'date' : f.fieldType === 'NUMBER' ? 'number' : 'text'} required={f.required} value={formValues[f.fieldKey] || ''} placeholder={f.placeholder || ''} onChange={(e) => setFormValues({ ...formValues, [f.fieldKey]: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  )}
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold mb-1">Additional Applicant Notes</label>
                <textarea rows={2} value={citizenNotes} onChange={(e) => setCitizenNotes(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Supporting Documents (PDF, JPG, PNG, WebP)</label>
                <label className="px-4 py-2 rounded-xl bg-[#DDEBDD]/60 text-[#315B43] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Attach Supporting Document
                  <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadDoc} />
                </label>
                {appFiles.map((f, i) => (
                  <div key={i} className="text-xs flex items-center justify-between p-2 rounded-xl bg-[#F8F8F2] border">
                    <span>{f.filename}</span>
                    <button type="button" onClick={() => setAppFiles(appFiles.filter((_, idx) => idx !== i))} className="text-rose-600 font-bold">Remove</button>
                  </div>
                ))}
              </div>
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-[#315B43] text-white text-sm font-bold hover:bg-[#26352B]">
              Submit Service Application
            </button>
          </form>
        )}

        {tab === 'applications' && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {apps.map((a) => (
                <div key={a.id} onClick={() => setActiveApp(a)} className={`cursor-pointer p-4 rounded-2xl bg-[#FFFFFF] border transition ${activeApp?.id === a.id ? 'border-[#315B43] ring-2 ring-[#DDEBDD]' : 'border-[#DDEBDD]'}`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-[#315B43]">{a.referenceNumber}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="font-bold text-sm mt-1">{a.serviceName}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{a.departmentName} · {new Date(a.submittedAt).toLocaleDateString()}</div>
                </div>
              ))}
              {apps.length === 0 && <div className="p-6 rounded-2xl bg-white border text-xs text-slate-500">No service applications submitted yet.</div>}
            </div>

            <div className="lg:col-span-3">
              {activeApp ? (
                <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-mono text-xs font-bold text-[#315B43]">{activeApp.referenceNumber}</div>
                      <h3 className="text-xl font-extrabold">{activeApp.serviceName}</h3>
                      <div className="text-xs text-slate-500">{activeApp.departmentName}</div>
                    </div>
                    <StatusBadge status={activeApp.status} />
                  </div>
                  {activeApp.adminRemarks && <div className="p-3 rounded-xl bg-[#DDEBDD]/45 text-xs"><strong>Admin Remark:</strong> {activeApp.adminRemarks}</div>}

                  {activeApp.status === 'DOCUMENTS_REQUIRED' && (
                    <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-2 text-xs">
                      <div className="font-bold text-orange-900">Action Required: Upload Missing Supporting Document</div>
                      <div className="flex flex-wrap gap-2">
                        <input type="text" value={missingDocLabel} onChange={(e) => setMissingDocLabel(e.target.value)} placeholder="Document label" className="flex-1 px-3 py-1.5 rounded-lg border bg-white" />
                        <label className="px-3.5 py-1.5 rounded-lg bg-[#315B43] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5" /> Upload Missing File
                          <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleMissingDocUpload(e, activeApp.id)} />
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase text-slate-500">Submitted Form Details</div>
                    <div className="grid sm:grid-cols-2 gap-2 text-xs bg-[#F8F8F2] p-3 rounded-xl">
                      {Object.entries(activeApp.formData || {}).map(([k, v]) => (
                        <div key={k}><span className="text-slate-500">{k}:</span> <strong>{String(v)}</strong></div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase text-slate-500">Protected Documents ({activeApp.documents.length})</div>
                    {activeApp.documents.map((d) => (
                      <div key={d.id} className="flex items-center justify-between p-2.5 rounded-xl border text-xs">
                        <span>{d.documentLabel} ({d.originalFilename})</span>
                        <button type="button" onClick={() => handlePrivateDownload(d.downloadUrl, d.originalFilename)} className="text-[#315B43] font-bold inline-flex items-center gap-1">
                          <Download className="w-3.5 h-3.5" /> Download
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase text-slate-500">Status Timeline</div>
                    {activeApp.statusHistory.map((h) => (
                      <div key={h.id} className="p-2.5 rounded-xl bg-[#F8F8F2] border text-xs flex justify-between">
                        <div><StatusBadge status={h.newStatus} /> <span className="ml-2">{h.publicRemarks}</span></div>
                        <span className="text-[10px] text-slate-400">{new Date(h.changedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {['APPROVED', 'COMPLETED'].includes(activeApp.status) && !activeApp.feedback && (
                    <button type="button" onClick={() => setFbDraft({ entityType: 'APPLICATION', entityId: activeApp.id, ref: activeApp.referenceNumber })} className="px-4 py-2 rounded-xl bg-[#315B43] text-white text-xs font-bold inline-flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5" /> Rate Service Experience
                    </button>
                  )}
                  {['SUBMITTED', 'DOCUMENTS_REQUIRED'].includes(activeApp.status) && (
                    <button type="button" onClick={() => citizenApi.cancelApplication(activeApp.id).then((u) => { setActiveApp(u); loadAll(); })} className="ml-2 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">
                      Cancel Application
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-white border border-[#DDEBDD] text-xs text-slate-500 text-center">Select an application from the left to view full details, timeline, and document requests.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'report' && (
          <form onSubmit={handleSubmitComplaint} className="bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-extrabold">Report a Neighborhood Civic Problem</h2>
            <ComplaintPinPicker
              latitude={cmpForm.latitude}
              longitude={cmpForm.longitude}
              onCoordsChange={(lat, lng) => setCmpForm({ ...cmpForm, latitude: lat, longitude: lng })}
            />
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div><label className="font-semibold block mb-1">Issue Title *</label><input type="text" required value={cmpForm.title} onChange={(e) => setCmpForm({ ...cmpForm, title: e.target.value })} placeholder="e.g. Broken streetlight at 4th Cross" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm" /></div>
              <div>
                <label className="font-semibold block mb-1">Category *</label>
                <select value={cmpForm.category} onChange={(e) => setCmpForm({ ...cmpForm, category: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  {COMPLAINT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Priority *</label>
                <select value={cmpForm.priority} onChange={(e) => setCmpForm({ ...cmpForm, priority: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div><label className="font-semibold block mb-1">Address *</label><input type="text" required value={cmpForm.address} onChange={(e) => setCmpForm({ ...cmpForm, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">City *</label><input type="text" required value={cmpForm.city} onChange={(e) => setCmpForm({ ...cmpForm, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">PIN Code *</label><input type="text" required value={cmpForm.pinCode} onChange={(e) => setCmpForm({ ...cmpForm, pinCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Detailed Description *</label><textarea required rows={3} value={cmpForm.description} onChange={(e) => setCmpForm({ ...cmpForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="px-4 py-2 rounded-xl bg-[#DDEBDD]/60 text-[#315B43] font-bold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Upload Issue Photos (JPG/PNG/WebP)
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadComplaintPhotos} />
              </label>
              <span>{cmpPhotoIds.map((p) => p.name).join(', ')}</span>
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-[#315B43] text-white text-sm font-bold hover:bg-[#26352B]">Submit Civic Complaint</button>
          </form>
        )}

        {tab === 'complaints' && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {complaints.map((c) => (
                <div key={c.id} onClick={() => setActiveCmp(c)} className={`cursor-pointer p-4 rounded-2xl bg-[#FFFFFF] border ${activeCmp?.id === c.id ? 'border-[#315B43] ring-2 ring-[#DDEBDD]' : 'border-[#DDEBDD]'}`}>
                  <div className="flex justify-between text-xs">
                    <span className="font-mono font-bold text-[#315B43]">{c.referenceNumber}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="font-bold text-sm mt-1">{c.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{c.category} · {c.city}</div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-3">
              {activeCmp ? (
                <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-4 text-xs">
                  <div className="flex justify-between">
                    <div>
                      <span className="font-mono font-bold text-[#315B43]">{activeCmp.referenceNumber}</span>
                      <h3 className="text-xl font-extrabold">{activeCmp.title}</h3>
                      <div>{activeCmp.category} · Assigned Dept: {activeCmp.departmentName || 'Pending'} {activeCmp.assignedStaffName ? `(${activeCmp.assignedStaffName})` : ''}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1"><StatusBadge status={activeCmp.status} /><PriorityBadge priority={activeCmp.priority} /></div>
                  </div>
                  <p className="p-3 rounded-xl bg-[#F8F8F2] border">{activeCmp.description}</p>
                  {activeCmp.statusHistory.map((h) => (
                    <div key={h.id} className="p-2.5 rounded-xl border flex justify-between">
                      <div><StatusBadge status={h.newStatus} /> <span className="ml-2">{h.publicRemarks}</span></div>
                      <span className="text-[10px] text-slate-400">{new Date(h.changedAt).toLocaleString()}</span>
                    </div>
                  ))}
                  {['RESOLVED', 'CLOSED'].includes(activeCmp.status) && !activeCmp.feedback && (
                    <button type="button" onClick={() => setFbDraft({ entityType: 'COMPLAINT', entityId: activeCmp.id, ref: activeCmp.referenceNumber })} className="px-4 py-2 rounded-xl bg-[#315B43] text-white font-bold">
                      Rate Resolution
                    </button>
                  )}
                  {['RESOLVED', 'CLOSED'].includes(activeCmp.status) && (
                    <div className="flex gap-2 pt-2">
                      <input type="text" value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} placeholder="Issue persists? Enter reason to reopen..." className="flex-1 px-3 py-2 rounded-xl border" />
                      <button type="button" onClick={() => citizenApi.reopenComplaint(activeCmp.id, reopenReason).then((u) => { setActiveCmp(u); setReopenReason(''); loadAll(); })} className="px-3.5 py-2 rounded-xl bg-orange-600 text-white font-bold inline-flex items-center gap-1">
                        <RotateCcw className="w-3.5 h-3.5" /> Reopen
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 rounded-3xl bg-white border border-[#DDEBDD] text-xs text-slate-500 text-center">Select a civic complaint to inspect status history, department assignment, and feedback controls.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'feedback' && (
          <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-3">
            <h2 className="text-lg font-extrabold">Your Feedback History</h2>
            {feedbacks.map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl bg-[#F8F8F2] border text-xs">
                <div className="font-bold">{f.referenceNumber} ({f.entityType}) · {f.rating} / 5 Stars</div>
                {f.comment && <div className="text-slate-600 mt-1">{f.comment}</div>}
              </div>
            ))}
            {feedbacks.length === 0 && <div className="text-xs text-slate-500">No feedback submitted yet.</div>}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-extrabold">All Notifications</h2>
              <button type="button" onClick={() => notificationsApi.markAllRead().then(loadAll)} className="text-xs font-bold text-[#315B43] underline">Mark all read</button>
            </div>
            {notifications.map((n) => (
              <div key={n.id} className={`p-3.5 rounded-xl border text-xs ${n.read ? 'bg-white' : 'bg-[#DDEBDD]/40 border-[#315B43]/30'}`}>
                <div className="flex justify-between font-bold"><span>{n.title}</span><span className="text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</span></div>
                <div className="text-slate-600 mt-1">{n.message}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={(e) => { e.preventDefault(); citizenApi.updateProfile(profForm).then((u) => { onUserChange(u); notifyMsg('Profile saved.'); }); }} className="bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-6 max-w-2xl space-y-3.5 text-xs">
            <h2 className="text-lg font-extrabold">Citizen Profile</h2>
            <div className="flex items-center gap-3">
              <label className="px-3.5 py-2 rounded-xl bg-[#DDEBDD]/60 text-[#315B43] font-bold cursor-pointer">
                Replace Photo
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) citizenApi.uploadProfilePhoto(f).then((u) => { onUserChange(u); notifyMsg('Photo updated.'); }); }} />
              </label>
              {user.profilePhotoUrl && (
                <button type="button" onClick={() => citizenApi.removeProfilePhoto().then((u) => { onUserChange(u); notifyMsg('Photo removed.'); })} className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 font-bold">
                  <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Remove Photo
                </button>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="font-semibold block mb-1">Full Name</label><input type="text" required value={profForm.fullName} onChange={(e) => setProfForm({ ...profForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" /></div>
              <div><label className="font-semibold block mb-1">Mobile</label><input type="text" required value={profForm.mobileNumber} onChange={(e) => setProfForm({ ...profForm, mobileNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" /></div>
              <div><label className="font-semibold block mb-1">City</label><input type="text" required value={profForm.city} onChange={(e) => setProfForm({ ...profForm, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" /></div>
              <div><label className="font-semibold block mb-1">State</label><input type="text" required value={profForm.stateName} onChange={(e) => setProfForm({ ...profForm, stateName: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" /></div>
            </div>
            <div><label className="font-semibold block mb-1">Address</label><input type="text" required value={profForm.address} onChange={(e) => setProfForm({ ...profForm, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" /></div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#315B43] text-white font-bold">Save Profile</button>
          </form>
        )}
      </div>

      {fbDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={submitFeedbackForm} className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-extrabold text-lg">Rate {fbDraft.ref}</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setFbRating(s)}>
                  <Star className={`w-6 h-6 ${s <= fbRating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <textarea rows={3} value={fbComment} onChange={(e) => setFbComment(e.target.value)} placeholder="Share feedback about speed & quality..." className="w-full px-3 py-2 rounded-xl border text-xs" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFbDraft(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#315B43] text-white text-xs font-bold">Submit Rating</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
