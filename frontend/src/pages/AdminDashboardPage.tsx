import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Download,
  FileText,
  History,
  LogOut,
  MapPin,
  Megaphone,
  Upload,
  Users,
} from 'lucide-react';
import { adminApi, fetchAuthorizedBlobUrl } from '../services/api';
import type {
  AdminAnalyticsDto,
  AnnouncementDto,
  ApplicationDto,
  AuditLogDto,
  CitizenDirectoryDto,
  ComplaintDto,
  ContactMessageDto,
  DepartmentDto,
  ServiceDto,
  UserDto,
} from '../types/gov';
import { CivicConnectLogo, DemoDisclaimerBanner, NotificationBell, PriorityBadge, StatusBadge } from '../components/CivicUi';

type AdminTab = 'analytics' | 'applications' | 'complaints' | 'departments' | 'services' | 'citizens' | 'announcements' | 'audit';

const PIE_COLORS = ['#315B43', '#2563EB', '#D97706', '#EA580C', '#10B981', '#64748B', '#E11D48'];

export const AdminDashboardPage: React.FC<{ user: UserDto; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [analytics, setAnalytics] = useState<AdminAnalyticsDto | null>(null);
  const [apps, setApps] = useState<ApplicationDto[]>([]);
  const [complaints, setComplaints] = useState<ComplaintDto[]>([]);
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [citizens, setCitizens] = useState<CitizenDirectoryDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [contacts, setContacts] = useState<ContactMessageDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);

  const [selectedApp, setSelectedApp] = useState<ApplicationDto | null>(null);
  const [appStatusNext, setAppStatusNext] = useState('UNDER_REVIEW');
  const [appRemark, setAppRemark] = useState('');
  const [appInternal, setAppInternal] = useState('');

  const [selectedCmp, setSelectedCmp] = useState<ComplaintDto | null>(null);
  const [cmpDeptId, setCmpDeptId] = useState('');
  const [cmpStaff, setCmpStaff] = useState('');
  const [cmpStatusNext, setCmpStatusNext] = useState('ACKNOWLEDGED');
  const [cmpRemark, setCmpRemark] = useState('');
  const [cmpInternal, setCmpInternal] = useState('');

  const [deptForm, setDeptForm] = useState({ code: '', name: '', categoryTag: '', description: '', contactEmail: '', helplineNumber: '' });
  const [svcForm, setSvcForm] = useState({
    departmentId: '1', name: '', category: 'Municipal Services', summary: '', description: '',
    eligibilityRequirements: '', requiredDocuments: '', processingDays: 7, processingInfo: '', feeAmount: '0.00',
  });
  const [annForm, setAnnForm] = useState({ title: '', description: '', departmentId: '', important: false, posterFileId: '' });
  const [toast, setToast] = useState('');

  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(''), 4000); };

  const loadAll = async () => {
    try {
      const [an, a, c, d, s, cz, ann, msg, log] = await Promise.all([
        adminApi.analytics(),
        adminApi.applications(),
        adminApi.complaints(),
        adminApi.departments(),
        adminApi.services(),
        adminApi.citizens(),
        adminApi.announcements(),
        adminApi.contactMessages(),
        adminApi.auditLogs(),
      ]);
      setAnalytics(an);
      setApps(a);
      setComplaints(c);
      setDepartments(d);
      setServices(s);
      setCitizens(cz);
      setAnnouncements(ann);
      setContacts(msg);
      setAuditLogs(log);
    } catch {
      // Interceptor handles expired session
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleDownloadProtected = async (url: string, filename: string) => {
    const blobUrl = await fetchAuthorizedBlobUrl(url);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.click();
  };

  const handleAppTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const updated = await adminApi.updateApplicationStatus(selectedApp.id, {
      status: appStatusNext, publicRemarks: appRemark, internalNotes: appInternal,
    });
    setSelectedApp(updated);
    setAppRemark(''); setAppInternal('');
    notify(`Application ${updated.referenceNumber} updated to ${updated.status}.`);
    loadAll();
  };

  const handleAssignCmp = async () => {
    if (!selectedCmp || !cmpDeptId || !cmpStaff.trim()) return;
    const updated = await adminApi.assignComplaint(selectedCmp.id, {
      departmentId: Number(cmpDeptId), assignedStaffName: cmpStaff.trim(),
      publicRemarks: cmpRemark || undefined, internalNotes: cmpInternal || undefined,
    });
    setSelectedCmp(updated);
    notify(`Complaint assigned to ${updated.departmentName}.`);
    loadAll();
  };

  const handleCmpStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCmp) return;
    const updated = await adminApi.updateComplaintStatus(selectedCmp.id, {
      status: cmpStatusNext, publicRemarks: cmpRemark, internalNotes: cmpInternal,
    });
    setSelectedCmp(updated);
    setCmpRemark(''); setCmpInternal('');
    notify(`Complaint ${updated.referenceNumber} updated to ${updated.status}.`);
    loadAll();
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2] text-[#26352B]">
      <DemoDisclaimerBanner />
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#DDEBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/"><CivicConnectLogo /></Link>
            <span className="px-2.5 py-1 rounded-full bg-[#315B43] text-white text-[10px] font-bold">ADMIN PORTAL</span>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationBell
              onOpenNotification={(n) => {
                if (n.entityType === 'APPLICATION') setTab('applications');
                else if (n.entityType === 'COMPLAINT') setTab('complaints');
              }}
            />
            <button type="button" onClick={() => { onLogout(); navigate('/admin/login'); }} className="px-3.5 py-2 rounded-xl bg-[#26352B] text-white text-xs font-bold inline-flex items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="p-6 rounded-3xl bg-[#26352B] text-white flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#DDEBDD] font-bold">GOVERNMENT ADMINISTRATION WORKSPACE</div>
            <h1 className="text-2xl font-extrabold mt-0.5">{user.fullName}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'applications', label: `Applications (${apps.length})`, icon: FileText },
              { id: 'complaints', label: `Complaints (${complaints.length})`, icon: MapPin },
              { id: 'departments', label: 'Departments', icon: Building2 },
              { id: 'services', label: 'Services', icon: ClipboardCheck },
              { id: 'citizens', label: `Citizens (${citizens.length})`, icon: Users },
              { id: 'announcements', label: 'Announcements & Inbox', icon: Megaphone },
              { id: 'audit', label: 'Audit Logs', icon: History },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                  tab === t.id ? 'bg-[#315B43] text-white' : 'bg-white/10 text-[#DDEBDD] hover:bg-white/20'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {toast && <div className="p-3.5 rounded-2xl bg-[#DDEBDD] border border-[#315B43]/30 text-[#315B43] text-xs font-bold">{toast}</div>}

        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                { l: 'Citizens', v: analytics.totalCitizens },
                { l: 'New Reg (30d)', v: analytics.newRegistrations30d },
                { l: 'Applications', v: analytics.totalApplications },
                { l: 'Pending Apps', v: analytics.pendingApplications },
                { l: 'Completed Apps', v: analytics.completedApplications },
                { l: 'Overdue SLA', v: analytics.overdueRequests },
                { l: 'Complaints', v: analytics.totalComplaints },
                { l: 'Open Complaints', v: analytics.openComplaints },
                { l: 'Resolved', v: analytics.resolvedComplaints },
              ].map((k, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD]">
                  <div className="text-[11px] font-semibold text-slate-500">{k.l}</div>
                  <div className="text-2xl font-extrabold text-[#315B43] mt-1">{k.v}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-white border border-[#DDEBDD]">
                <h3 className="text-sm font-extrabold mb-3">Monthly Application Trends</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.monthlyApplications}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip /><Legend />
                      <Line type="monotone" dataKey="submitted" stroke="#2563EB" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="completed" stroke="#315B43" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#DDEBDD]">
                <h3 className="text-sm font-extrabold mb-3">Applications by Department</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.applicationsByDepartment}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="department" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#315B43" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#DDEBDD]">
                <h3 className="text-sm font-extrabold mb-3">Application Status Distribution</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics.applicationStatusDist.filter((x) => x.count > 0)} dataKey="count" nameKey="status" outerRadius={80} label>
                        {analytics.applicationStatusDist.filter((x) => x.count > 0).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip /><Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#DDEBDD]">
                <h3 className="text-sm font-extrabold mb-3">Complaint Categories</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.complaintCategories}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#D97706" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'applications' && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 space-y-2.5">
              {apps.map((a) => (
                <div key={a.id} onClick={() => { setSelectedApp(a); setAppStatusNext(a.status === 'SUBMITTED' ? 'UNDER_REVIEW' : 'APPROVED'); }} className={`cursor-pointer p-4 rounded-2xl bg-white border ${selectedApp?.id === a.id ? 'border-[#315B43] ring-2 ring-[#DDEBDD]' : 'border-[#DDEBDD]'}`}>
                  <div className="flex justify-between text-xs"><span className="font-mono font-bold text-[#315B43]">{a.referenceNumber}</span><StatusBadge status={a.status} /></div>
                  <div className="font-bold text-sm mt-1">{a.serviceName}</div>
                  <div className="text-[11px] text-slate-500">{a.citizenName} · {a.departmentName}</div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-3">
              {selectedApp ? (
                <div className="p-6 rounded-3xl bg-white border border-[#DDEBDD] space-y-4 text-xs">
                  <div className="flex justify-between">
                    <div>
                      <span className="font-mono font-bold text-[#315B43]">{selectedApp.referenceNumber}</span>
                      <h2 className="text-xl font-extrabold">{selectedApp.serviceName}</h2>
                      <div>Applicant: {selectedApp.citizenName} ({selectedApp.citizenEmail})</div>
                    </div>
                    <StatusBadge status={selectedApp.status} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 p-3 rounded-xl bg-[#F8F8F2]">
                    {Object.entries(selectedApp.formData || {}).map(([k, v]) => <div key={k}><span className="text-slate-500">{k}:</span> <strong>{String(v)}</strong></div>)}
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-600">Supporting Documents ({selectedApp.documents.length})</div>
                    {selectedApp.documents.map((d) => (
                      <div key={d.id} className="flex justify-between p-2 rounded-xl border">
                        <span>{d.documentLabel} ({d.originalFilename})</span>
                        <button type="button" onClick={() => handleDownloadProtected(d.downloadUrl, d.originalFilename)} className="text-[#315B43] font-bold inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" /> View/Save</button>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAppTransition} className="p-4 rounded-2xl bg-[#DDEBDD]/40 space-y-2.5">
                    <div className="font-bold">Process Application Decision</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      <select value={appStatusNext} onChange={(e) => setAppStatusNext(e.target.value)} className="px-3 py-2 rounded-xl border bg-white font-semibold">
                        {['UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input type="text" value={appRemark} onChange={(e) => setAppRemark(e.target.value)} placeholder="Citizen-visible remarks..." className="px-3 py-2 rounded-xl border bg-white" />
                    </div>
                    <input type="text" value={appInternal} onChange={(e) => setAppInternal(e.target.value)} placeholder="Internal admin verification notes..." className="w-full px-3 py-2 rounded-xl border bg-white" />
                    <button type="submit" className="px-5 py-2 rounded-xl bg-[#315B43] text-white font-bold">Update Status</button>
                  </form>
                </div>
              ) : <div className="p-8 rounded-3xl bg-white border text-xs text-slate-500 text-center">Select an application to inspect documents and update status.</div>}
            </div>
          </div>
        )}

        {tab === 'complaints' && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 space-y-2.5">
              {complaints.map((c) => (
                <div key={c.id} onClick={() => { setSelectedCmp(c); setCmpDeptId(c.departmentId ? String(c.departmentId) : String(departments[0]?.id || '1')); setCmpStaff(c.assignedStaffName || ''); }} className={`cursor-pointer p-4 rounded-2xl bg-white border ${selectedCmp?.id === c.id ? 'border-[#315B43] ring-2 ring-[#DDEBDD]' : 'border-[#DDEBDD]'}`}>
                  <div className="flex justify-between text-xs"><span className="font-mono font-bold text-[#315B43]">{c.referenceNumber}</span><StatusBadge status={c.status} /></div>
                  <div className="font-bold text-sm mt-1">{c.title}</div>
                  <div className="text-[11px] text-slate-500">{c.category} · {c.city}</div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-3">
              {selectedCmp ? (
                <div className="p-6 rounded-3xl bg-white border border-[#DDEBDD] space-y-4 text-xs">
                  <div className="flex justify-between">
                    <div>
                      <span className="font-mono font-bold text-[#315B43]">{selectedCmp.referenceNumber}</span>
                      <h2 className="text-xl font-extrabold">{selectedCmp.title}</h2>
                      <div>Citizen: {selectedCmp.citizenName} · Coords: {selectedCmp.latitude}, {selectedCmp.longitude}</div>
                    </div>
                    <PriorityBadge priority={selectedCmp.priority} />
                  </div>
                  <p className="p-3 rounded-xl bg-[#F8F8F2] border">{selectedCmp.description}</p>
                  <div className="p-4 rounded-2xl bg-[#DDEBDD]/40 space-y-3">
                    <div className="font-bold">Assign Department &amp; Officer</div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      <select value={cmpDeptId} onChange={(e) => setCmpDeptId(e.target.value)} className="px-3 py-2 rounded-xl border bg-white">
                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                      <input type="text" value={cmpStaff} onChange={(e) => setCmpStaff(e.target.value)} placeholder="Staff / Officer Name" className="px-3 py-2 rounded-xl border bg-white" />
                      <button type="button" onClick={handleAssignCmp} className="px-4 py-2 rounded-xl bg-[#26352B] text-white font-bold">Assign Crew</button>
                    </div>
                    <form onSubmit={handleCmpStatus} className="grid sm:grid-cols-3 gap-2 pt-2 border-t border-[#315B43]/15">
                      <select value={cmpStatusNext} onChange={(e) => setCmpStatusNext(e.target.value)} className="px-3 py-2 rounded-xl border bg-white font-semibold">
                        {['ACKNOWLEDGED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input type="text" value={cmpRemark} onChange={(e) => setCmpRemark(e.target.value)} placeholder="Public progress update..." className="px-3 py-2 rounded-xl border bg-white" />
                      <button type="submit" className="px-4 py-2 rounded-xl bg-[#315B43] text-white font-bold">Update Status</button>
                    </form>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border cursor-pointer font-bold">
                      <Upload className="w-3.5 h-3.5 text-[#315B43]" /> Upload Resolution Photo
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) adminApi.uploadResolutionPhoto(selectedCmp.id, f).then(() => { notify('Resolution photo uploaded.'); loadAll(); }); }} />
                    </label>
                  </div>
                </div>
              ) : <div className="p-8 rounded-3xl bg-white border text-xs text-slate-500 text-center">Select a civic complaint to assign departments, staff officers, and update repair status.</div>}
            </div>
          </div>
        )}

        {tab === 'departments' && (
          <div className="grid lg:grid-cols-3 gap-6 text-xs">
            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-3">
              {departments.map((d) => (
                <div key={d.id} className="p-4 rounded-2xl bg-white border border-[#DDEBDD] space-y-1.5">
                  <div className="flex justify-between font-bold"><span>{d.code}</span><button type="button" onClick={() => adminApi.updateDepartment(d.id, { ...d, active: !d.active }).then(loadAll)} className="px-2 py-0.5 rounded bg-[#DDEBDD] text-[#315B43]">{d.active ? 'Active' : 'Inactive'}</button></div>
                  <div className="font-extrabold text-sm">{d.name}</div>
                  <div className="text-slate-500">Services: {d.serviceCount} · Apps: {d.applicationCount} · Complaints: {d.complaintCount}</div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); adminApi.createDepartment({ ...deptForm, active: true }).then(() => { setDeptForm({ code: '', name: '', categoryTag: '', description: '', contactEmail: '', helplineNumber: '' }); notify('Department added.'); loadAll(); }); }} className="p-5 rounded-2xl bg-white border space-y-2.5 h-fit">
              <h2 className="font-extrabold text-sm">Create Department</h2>
              <input type="text" required value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} placeholder="Code (e.g. PARKS)" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} placeholder="Department Name" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={deptForm.categoryTag} onChange={(e) => setDeptForm({ ...deptForm, categoryTag: e.target.value })} placeholder="Category Tag" className="w-full px-3 py-2 rounded-xl border" />
              <input type="email" required value={deptForm.contactEmail} onChange={(e) => setDeptForm({ ...deptForm, contactEmail: e.target.value })} placeholder="Contact Email" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={deptForm.helplineNumber} onChange={(e) => setDeptForm({ ...deptForm, helplineNumber: e.target.value })} placeholder="Helpline Number" className="w-full px-3 py-2 rounded-xl border" />
              <textarea required value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 rounded-xl border" />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#315B43] text-white font-bold">Add Department</button>
            </form>
          </div>
        )}

        {tab === 'services' && (
          <div className="grid lg:grid-cols-3 gap-6 text-xs">
            <div className="lg:col-span-2 space-y-2.5">
              {services.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl bg-white border border-[#DDEBDD] flex justify-between items-center gap-3">
                  <div>
                    <div className="font-bold text-sm">{s.name}</div>
                    <div className="text-slate-500">{s.departmentName} · {s.category} · Fee ₹{s.feeAmount}</div>
                  </div>
                  <button type="button" onClick={() => adminApi.updateService(s.id, { ...s, published: !s.published, formFields: s.formFields }).then(loadAll)} className="px-3 py-1 rounded-xl bg-[#DDEBDD] text-[#315B43] font-bold">
                    {s.published ? 'Published' : 'Draft'}
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); adminApi.createService({ ...svcForm, departmentId: Number(svcForm.departmentId), feeAmount: Number(svcForm.feeAmount), published: true, active: true, formFields: [{ fieldKey: 'details', fieldLabel: 'Request Details', fieldType: 'TEXTAREA', required: true, placeholder: 'Provide request summary', sortOrder: 1 }] }).then(() => { notify('Service published.'); loadAll(); }); }} className="p-5 rounded-2xl bg-white border space-y-2.5 h-fit">
              <h2 className="font-extrabold text-sm">Add Public Service Template</h2>
              <select value={svcForm.departmentId} onChange={(e) => setSvcForm({ ...svcForm, departmentId: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white">
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input type="text" required value={svcForm.name} onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })} placeholder="Service Name" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={svcForm.summary} onChange={(e) => setSvcForm({ ...svcForm, summary: e.target.value })} placeholder="Short Summary" className="w-full px-3 py-2 rounded-xl border" />
              <textarea required value={svcForm.description} onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })} placeholder="Full Description" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={svcForm.eligibilityRequirements} onChange={(e) => setSvcForm({ ...svcForm, eligibilityRequirements: e.target.value })} placeholder="Eligibility" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={svcForm.requiredDocuments} onChange={(e) => setSvcForm({ ...svcForm, requiredDocuments: e.target.value })} placeholder="Required Documents" className="w-full px-3 py-2 rounded-xl border" />
              <input type="text" required value={svcForm.processingInfo} onChange={(e) => setSvcForm({ ...svcForm, processingInfo: e.target.value })} placeholder="Processing Info" className="w-full px-3 py-2 rounded-xl border" />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#315B43] text-white font-bold">Create Service</button>
            </form>
          </div>
        )}

        {tab === 'citizens' && (
          <div className="p-5 rounded-2xl bg-white border overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="border-b text-slate-500"><tr><th className="py-2">Name</th><th>Email</th><th>City</th><th>Apps</th><th>Complaints</th><th>Status</th></tr></thead>
              <tbody className="divide-y">
                {citizens.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 font-bold">{c.fullName}</td><td>{c.email}</td><td>{c.city}</td><td>{c.applicationCount}</td><td>{c.complaintCount}</td>
                    <td><button type="button" onClick={() => adminApi.toggleCitizenActive(c.id).then(loadAll)} className="px-2.5 py-1 rounded-lg bg-[#DDEBDD] text-[#315B43] font-bold">{c.active ? 'Active' : 'Suspended'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="grid lg:grid-cols-2 gap-6 text-xs">
            <div className="p-5 rounded-2xl bg-white border space-y-3">
              <h2 className="font-extrabold text-sm">Publish Public Announcement</h2>
              <form onSubmit={(e) => { e.preventDefault(); adminApi.createAnnouncement({ title: annForm.title, description: annForm.description, departmentId: annForm.departmentId ? Number(annForm.departmentId) : null, posterFileId: annForm.posterFileId ? Number(annForm.posterFileId) : null, important: annForm.important, published: true }).then(() => { setAnnForm({ title: '', description: '', departmentId: '', important: false, posterFileId: '' }); notify('Announcement published.'); loadAll(); }); }} className="space-y-2.5">
                <input type="text" required value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Announcement Title" className="w-full px-3 py-2 rounded-xl border" />
                <textarea required rows={3} value={annForm.description} onChange={(e) => setAnnForm({ ...annForm, description: e.target.value })} placeholder="Announcement description..." className="w-full px-3 py-2 rounded-xl border" />
                <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={annForm.important} onChange={(e) => setAnnForm({ ...annForm, important: e.target.checked })} /> Mark Important</label>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#315B43] text-white font-bold">Publish Advisory</button>
              </form>
              {announcements.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-[#F8F8F2] border flex justify-between items-center">
                  <div><strong>{a.title}</strong></div>
                  <button type="button" onClick={() => adminApi.toggleArchiveAnnouncement(a.id).then(loadAll)} className="text-[#315B43] font-bold">{a.archived ? 'Restore' : 'Archive'}</button>
                </div>
              ))}
            </div>
            <div className="p-5 rounded-2xl bg-white border space-y-3">
              <h2 className="font-extrabold text-sm">Contact Messages ({contacts.length})</h2>
              {contacts.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-[#F8F8F2] border space-y-1.5">
                  <div className="flex justify-between font-bold"><span>{m.referenceCode}</span><span>{m.status}</span></div>
                  <div>{m.subject} — {m.name} ({m.email})</div>
                  <div>{m.message}</div>
                  {m.status !== 'RESOLVED' && <button type="button" onClick={() => adminApi.resolveContact(m.id, { status: 'RESOLVED', adminReply: 'Addressed by municipal desk.' }).then(loadAll)} className="px-3 py-1 rounded-lg bg-[#315B43] text-white font-bold">Mark Resolved</button>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="p-5 rounded-2xl bg-white border overflow-x-auto text-xs">
            <h2 className="font-extrabold text-sm mb-3">Immutable Admin Audit Trail</h2>
            <table className="w-full text-left">
              <thead className="border-b text-slate-500"><tr><th className="py-2">Time</th><th>Admin</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
              <tbody className="divide-y">
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                    <td className="font-semibold">{l.actorEmail}</td>
                    <td className="font-mono font-bold text-[#315B43]">{l.action}</td>
                    <td>{l.entityType} #{l.entityId}</td>
                    <td>{l.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
