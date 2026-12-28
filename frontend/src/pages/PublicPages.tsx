import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { publicApi } from '../services/api';
import type {
  AnnouncementDto,
  DepartmentDto,
  PublicPortalStatsDto,
  PublicTrackResultDto,
  ServiceDto,
} from '../types/gov';
import { CivicConnectLogo, DemoDisclaimerBanner, StatusBadge } from '../components/CivicUi';
import { PublicComplaintsMap } from '../components/GovMap';

const PublicNavbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <DemoDisclaimerBanner />
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur border-b border-[#DDEBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/"><CivicConnectLogo /></Link>
          <nav className="hidden lg:flex items-center gap-5 text-xs font-bold text-[#26352B]">
            <Link to="/" className="hover:text-[#315B43]">Home</Link>
            <Link to="/services" className="hover:text-[#315B43]">Services</Link>
            <Link to="/citizen/report" className="hover:text-[#315B43]">Report an Issue</Link>
            <Link to="/track" className="hover:text-[#315B43]">Track Request</Link>
            <Link to="/announcements" className="hover:text-[#315B43]">Announcements</Link>
            <Link to="/about" className="hover:text-[#315B43]">About</Link>
            <Link to="/contact" className="hover:text-[#315B43]">Contact</Link>
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            <Link to="/login" className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#26352B] hover:bg-[#DDEBDD]/50">
              Citizen Login
            </Link>
            <Link to="/admin/login" className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#315B43] bg-[#DDEBDD]/70 hover:bg-[#DDEBDD]">
              Admin Portal
            </Link>
            <Link to="/register" className="px-4 py-2 rounded-xl text-xs font-bold bg-[#315B43] text-[#FFFFFF] hover:bg-[#26352B]">
              Register
            </Link>
          </div>
          <button type="button" onClick={() => setOpen((v) => !v)} className="lg:hidden p-2 rounded-xl bg-[#DDEBDD]/60 text-[#315B43]" aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {open && (
          <div className="lg:hidden border-t border-[#DDEBDD] bg-white px-4 py-3 space-y-2 text-xs font-bold">
            <Link to="/services" className="block py-1">Services</Link>
            <Link to="/track" className="block py-1">Track Request</Link>
            <Link to="/announcements" className="block py-1">Announcements</Link>
            <Link to="/contact" className="block py-1">Contact</Link>
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="flex-1 text-center py-2 rounded-xl border border-[#315B43] text-[#315B43]">Citizen Login</Link>
              <Link to="/admin/login" className="flex-1 text-center py-2 rounded-xl bg-[#315B43] text-white">Admin Portal</Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

const PublicFooter: React.FC = () => (
  <footer className="bg-[#26352B] text-[#F8F8F2] py-12 mt-14">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-8 text-xs">
      <div className="space-y-2">
        <div className="text-base font-extrabold text-white">CivicConnect (Demonstration Portal)</div>
        <p className="text-[#DDEBDD]/85 leading-relaxed">
          Educational &amp; enterprise demonstration platform showcasing digital public-service workflows. Not affiliated with any official municipal authority.
        </p>
      </div>
      <div className="space-y-1.5">
        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Portal Navigation</div>
        <div><Link to="/services" className="hover:underline">Government Service Templates</Link></div>
        <div><Link to="/track" className="hover:underline">Track Reference Status</Link></div>
        <div><Link to="/announcements" className="hover:underline">Public Advisories</Link></div>
        <div><Link to="/contact" className="hover:underline">Helpdesk &amp; Emergency Info</Link></div>
      </div>
      <div className="space-y-1.5" id="legal">
        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Privacy, Terms &amp; Accessibility</div>
        <p className="text-[#DDEBDD]/80">
          Citizen emails, home addresses, and private supporting PDFs are restricted strictly to owners and verified administrators.
        </p>
        <p className="text-[#DDEBDD]/80">
          Supports keyboard navigation and <code>prefers-reduced-motion</code> accessibility standards.
        </p>
      </div>
    </div>
  </footer>
);

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<PublicPortalStatsDto | null>(null);
  const [searchQ, setSearchQ] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    publicApi.stats().then(setStats).catch(() => null);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/services${searchQ.trim() ? `?q=${encodeURIComponent(searchQ.trim())}` : ''}`);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2] text-[#26352B]">
      <PublicNavbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F8F8F2] to-[#DDEBDD]/60 py-14 sm:py-20 border-b border-[#DDEBDD]">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm text-xs font-bold text-[#315B43] absolute top-10 right-16"
        >
          <FileText className="w-4 h-4" /> Online Certificate Workflows
        </motion.div>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm text-xs font-bold text-[#315B43] absolute bottom-12 left-12"
        >
          <MapPin className="w-4 h-4" /> Geo-Pinned Neighborhood Issues
        </motion.div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#DDEBDD] text-[#315B43] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Unified Citizen Services &amp; Municipal Grievance Portal (Demo)
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#26352B] tracking-tight leading-tight max-w-3xl mx-auto">
            Transparent Digital Public Services for{' '}
            <span className="text-[#315B43]">Connected Communities.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Discover public service templates, submit supporting documents securely, pin civic infrastructure problems on OpenStreetMap, and track every department update in real time.
          </p>

          <form onSubmit={submitSearch} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search public services (e.g. Residence, Water Connection, Income)..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#DDEBDD] bg-[#FFFFFF] text-sm focus:outline-none focus:ring-2 focus:ring-[#315B43]"
              />
            </div>
            <button type="submit" className="px-6 py-3 rounded-2xl bg-[#315B43] text-[#FFFFFF] text-sm font-bold hover:bg-[#26352B] inline-flex items-center justify-center gap-1.5">
              Search Services <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link to="/citizen/report" className="px-5 py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold hover:bg-[#26352B]">
              Report a Civic Issue
            </Link>
            <Link to="/track" className="px-5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#315B43] text-[#315B43] text-xs font-bold hover:bg-[#DDEBDD]/40">
              Track Application / Complaint
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
            {[
              { label: 'Service Templates', val: stats?.totalServices ?? 0 },
              { label: 'Applications Logged', val: stats?.totalApplications ?? 0 },
              { label: 'Civic Issues Logged', val: stats?.totalComplaints ?? 0 },
              { label: 'Issues Resolved', val: stats?.resolvedComplaints ?? 0 },
            ].map((s, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#315B43]">{s.val}</div>
                <div className="text-xs font-semibold text-slate-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-[#26352B]">Popular Public Services (Demo Templates)</h2>
            <p className="text-xs text-slate-600 mt-1">Dynamic application forms with eligibility rules, fee previews, and document uploads.</p>
          </div>
          <Link to="/services" className="text-xs font-bold text-[#315B43] hover:underline">View All Services →</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {(stats?.popularServices || []).map((s) => (
            <div key={s.id} className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] hover:border-[#315B43] transition shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DDEBDD] text-[#315B43]">{s.departmentName}</span>
                <h3 className="font-bold text-base text-[#26352B] mt-2.5">{s.name}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{s.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-500">SLA: {s.processingDays} days · Fee ₹{s.feeAmount}</span>
                <Link to={`/citizen/apply/${s.id}`} className="font-bold text-[#315B43] hover:underline">Apply →</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#FFFFFF] border-y border-[#DDEBDD] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-5 gap-8 items-center">
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold text-[#315B43] uppercase tracking-wider">Civic Infrastructure Reporting</span>
            <h2 className="text-2xl font-extrabold text-[#26352B]">Neighborhood Issue Map (Privacy-Protected)</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Citizens pin potholes, broken streetlights, water leaks, and sanitation hazards. Public pins show only area/city and status — never private names, phone numbers, or home details.
            </p>
            <Link to="/citizen/report" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold">
              Pin an Issue Now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-3">
            <PublicComplaintsMap complaints={stats?.mapComplaints || []} heightClass="h-80" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#26352B] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#315B43]" /> Latest Public Announcements
            </h2>
            <Link to="/announcements" className="text-xs font-bold text-[#315B43] hover:underline">All Advisories</Link>
          </div>
          {(stats?.announcements || []).slice(0, 3).map((a) => (
            <div key={a.id} className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#315B43]">{a.departmentName || 'Citywide'}</span>
                {a.important && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">IMPORTANT</span>}
              </div>
              <div className="font-bold text-sm text-[#26352B]">{a.title}</div>
              <p className="text-xs text-slate-600 line-clamp-2">{a.description}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#26352B] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#315B43]" /> Department Directory
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {(stats?.departments || []).map((d) => (
              <div key={d.id} className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] text-xs space-y-1">
                <div className="font-bold text-[#26352B]">{d.name}</div>
                <div className="text-slate-500">{d.categoryTag}</div>
                <div className="text-[#315B43] font-semibold">Helpline: {d.helplineNumber}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-6 space-y-3">
        <h2 className="text-xl font-extrabold text-center text-[#26352B]">Frequently Asked Questions</h2>
        {[
          { q: 'Is this an official government portal?', a: 'No. CivicConnect is a demonstration platform illustrating public service forms, missing-document workflows, and municipal map-pinned issue tracking.' },
          { q: 'How do missing-document requests work?', a: 'When an admin flags an application as DOCUMENTS_REQUIRED, you receive a notification and can upload the missing PDF/JPG directly inside your Citizen Dashboard.' },
          { q: 'Who can view uploaded identity documents?', a: 'Files are served only through authenticated endpoints checking that you own the document or are a verified Government Admin.' },
        ].map((f, i) => (
          <div key={i} className="rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] overflow-hidden">
            <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full px-5 py-3.5 text-left flex justify-between items-center text-xs font-bold">
              <span>{f.q}</span>
              <ChevronDown className={`w-4 h-4 transition ${openFaq === i ? 'rotate-180' : ''}`} />
            </button>
            {openFaq === i && <div className="px-5 pb-4 text-xs text-slate-600">{f.a}</div>}
          </div>
        ))}
      </section>

      <PublicFooter />
    </div>
  );
};

export const PublicServicesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [depts, setDepts] = useState<DepartmentDto[]>([]);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [deptId, setDeptId] = useState('');
  const [category, setCategory] = useState('');

  const load = () => {
    publicApi.services({ q: q || undefined, departmentId: deptId || undefined, category: category || undefined }).then(setServices);
  };

  useEffect(() => {
    publicApi.departments().then(setDepts);
    load();
  }, [deptId, category]);

  const categories = useMemo(() => Array.from(new Set(services.map((s) => s.category))), [services]);

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <PublicNavbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-4">
          <h1 className="text-2xl font-extrabold text-[#26352B]">Government Service Catalog (Demo Templates)</h1>
          <div className="grid sm:grid-cols-4 gap-3">
            <input type="text" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Search services..." className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:col-span-2" />
            <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="">All Departments</option>
              {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <button type="button" onClick={load} className="px-4 py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold">Filter Services</button>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setCategory('')} className={`px-3 py-1 rounded-full text-xs font-semibold ${!category ? 'bg-[#315B43] text-white' : 'bg-[#DDEBDD]/60 text-[#26352B]'}`}>All</button>
              {categories.map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} className={`px-3 py-1 rounded-full text-xs font-semibold ${category === c ? 'bg-[#315B43] text-white' : 'bg-[#DDEBDD]/60 text-[#26352B]'}`}>{c}</button>
              ))}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s) => (
            <div key={s.id} className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-[#DDEBDD] text-[#315B43]">{s.departmentName}</span>
                  <span className="font-semibold text-slate-500">{s.processingDays} days</span>
                </div>
                <h2 className="font-extrabold text-base text-[#26352B]">{s.name}</h2>
                <p className="text-xs text-slate-600">{s.description}</p>
                <div className="text-[11px] bg-[#F8F8F2] p-3 rounded-xl space-y-1">
                  <div><strong>Eligibility:</strong> {s.eligibilityRequirements}</div>
                  <div><strong>Required Docs:</strong> {s.requiredDocuments}</div>
                  <div><strong>Applicable Fee:</strong> ₹{s.feeAmount}</div>
                </div>
              </div>
              <Link to={`/citizen/apply/${s.id}`} className="w-full py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold text-center hover:bg-[#26352B]">
                Apply Online (Demo)
              </Link>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export const TrackRequestPage: React.FC = () => {
  const [refInput, setRefInput] = useState('');
  const [result, setResult] = useState<PublicTrackResultDto | null>(null);
  const [err, setErr] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setResult(null);
    if (!refInput.trim()) return;
    try {
      const data = await publicApi.track(refInput.trim());
      setResult(data);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Reference number not found.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <PublicNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm space-y-4">
          <h1 className="text-2xl font-extrabold text-[#26352B]">Track Application or Civic Complaint</h1>
          <p className="text-xs text-slate-600">Enter your reference number (e.g. <code>APP-2026-0001</code> or <code>CMP-2026-0001</code>).</p>
          <form onSubmit={handleTrack} className="flex gap-2.5">
            <input type="text" required value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder="APP-2026-0001 or CMP-2026-0001" className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold">Track Status</button>
          </form>
          {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

          {result && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono font-bold text-[#315B43]">{result.referenceNumber} · {result.kind}</div>
                  <div className="font-extrabold text-lg text-[#26352B]">{result.titleOrService}</div>
                  <div className="text-xs text-slate-500">Department: {result.departmentName}</div>
                </div>
                <StatusBadge status={result.status} />
              </div>
              {result.latestRemark && <div className="p-3 rounded-xl bg-[#DDEBDD]/40 text-xs text-[#26352B]">{result.latestRemark}</div>}
              <div className="space-y-2">
                {result.timeline.map((h) => (
                  <div key={h.id} className="p-3 rounded-xl border border-slate-200 bg-[#F8F8F2] text-xs flex justify-between gap-3">
                    <div>
                      <StatusBadge status={h.newStatus} />
                      <div className="mt-1 text-slate-700">{h.publicRemarks}</div>
                    </div>
                    <div className="text-[10px] text-slate-400 shrink-0">{new Date(h.changedAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export const PublicAnnouncementsPage: React.FC = () => {
  const [items, setItems] = useState<AnnouncementDto[]>([]);
  useEffect(() => { publicApi.announcements().then(setItems); }, []);

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <PublicNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-5">
        <h1 className="text-2xl font-extrabold text-[#26352B]">Official Public Announcements (Demo Advisories)</h1>
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a.id} className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#DDEBDD] shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#315B43]">{a.departmentName || 'Citywide'}</span>
                <div className="flex items-center gap-2">
                  {a.important && <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">IMPORTANT</span>}
                  <span className="text-slate-400">{new Date(a.publishDate).toLocaleDateString()}</span>
                </div>
              </div>
              <h2 className="text-lg font-extrabold text-[#26352B]">{a.title}</h2>
              {a.posterUrl && <img src={a.posterUrl} alt={a.title} className="max-h-56 rounded-xl border border-slate-200 object-cover" />}
              <p className="text-xs text-slate-700 leading-relaxed">{a.description}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export const AboutAndContactPage: React.FC<{ section: 'about' | 'contact' }> = ({ section }) => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [refCode, setRefCode] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setRefCode('');
    try {
      const res = await publicApi.contact(form);
      setRefCode(res.referenceCode);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Submission failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <PublicNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD] space-y-3">
          <h1 className="text-2xl font-extrabold text-[#26352B]">{section === 'about' ? 'About CivicConnect (Demonstration Platform)' : 'Contact & Emergency Helplines'}</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            CivicConnect demonstrates end-to-end citizen service applications, secure supporting document workflows, civic grievance tracking with map coordinates, and role-based municipal governance.
          </p>
          <div className="grid sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-[#DDEBDD]/40 font-semibold"><Phone className="w-4 h-4 text-[#315B43] mb-1" /> Civic Control Room: 1800-101-2000</div>
            <div className="p-3.5 rounded-xl bg-[#DDEBDD]/40 font-semibold"><Clock className="w-4 h-4 text-[#315B43] mb-1" /> Water &amp; Drain Emergency: 24x7</div>
            <div className="p-3.5 rounded-xl bg-[#DDEBDD]/40 font-semibold"><Mail className="w-4 h-4 text-[#315B43] mb-1" /> helpdesk@civicconnect.demo</div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFFFF] border border-[#DDEBDD]">
          <h2 className="text-xl font-extrabold text-[#26352B] mb-4">Send a Message to Administration</h2>
          {refCode && <div className="mb-3 p-3 rounded-xl bg-[#DDEBDD] text-[#315B43] text-xs font-bold"><CheckCircle2 className="inline w-4 h-4 mr-1" /> Received! Reference: {refCode}</div>}
          {err && <div className="mb-3 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{err}</div>}
          <form onSubmit={submit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full Name" className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email Address" className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
            </div>
            <input type="text" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
            <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Your message..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#315B43] text-white text-xs font-bold">Submit Message</button>
          </form>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
