import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, Upload, UserPlus } from 'lucide-react';
import { authApi } from '../services/api';
import type { UserDto } from '../types/gov';
import { CivicConnectLogo, DemoDisclaimerBanner } from '../components/CivicUi';

export const RegisterPage: React.FC<{ onAuthSuccess: (u: UserDto, a: string, r: string) => void }> = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', mobileNumber: '', dateOfBirth: '1995-01-15', gender: '',
    address: '', city: 'Bengaluru', stateName: 'Karnataka', pinCode: '',
    password: '', confirmPassword: '', termsAccepted: false,
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      setErr('Profile picture must be JPG, PNG, or WebP.');
      return;
    }
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
    setErr('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (form.password !== form.confirmPassword) { setErr('Passwords do not match.'); return; }
    if (!form.termsAccepted) { setErr('Please accept the terms and privacy notice.'); return; }
    setBusy(true);
    try {
      let data;
      if (photo) {
        const fd = new FormData();
        fd.append('data', new Blob([JSON.stringify(form)], { type: 'application/json' }));
        fd.append('photo', photo);
        data = await authApi.registerWithPhoto(fd);
      } else {
        data = await authApi.register(form);
      }
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/citizen');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2] text-[#26352B]">
      <DemoDisclaimerBanner />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <Link to="/"><CivicConnectLogo /></Link>
            <span className="px-3 py-1 rounded-full bg-[#DDEBDD] text-[#315B43] text-[10px] font-bold">CITIZEN SIGN UP</span>
          </div>
          <h1 className="text-2xl font-extrabold">Citizen Account Registration</h1>
          {err && <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{err}</div>}
          <form onSubmit={submit} className="space-y-3.5 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="font-semibold block mb-1">Full Name *</label><input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Email *</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Mobile Number *</label><input type="tel" required value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Date of Birth *</label><input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Gender (Optional)</label><select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></div>
              <div><label className="font-semibold block mb-1">PIN Code *</label><input type="text" required value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
            </div>
            <div><label className="font-semibold block mb-1">Address *</label><input type="text" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="font-semibold block mb-1">City / Municipality *</label><input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">State *</label><input type="text" required value={form.stateName} onChange={(e) => setForm({ ...form, stateName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Password (min 8) *</label><input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
              <div><label className="font-semibold block mb-1">Confirm Password *</label><input type="password" required minLength={8} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" /></div>
            </div>
            <div className="flex items-center gap-3">
              {preview && <img src={preview} alt="Avatar" className="w-11 h-11 rounded-full object-cover border" />}
              <label className="px-3.5 py-2 rounded-xl bg-[#DDEBDD]/50 text-[#315B43] font-bold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> {photo ? photo.name : 'Upload Profile Photo (Optional)'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pickPhoto} />
              </label>
              {photo && <button type="button" onClick={() => { setPhoto(null); setPreview(null); }} className="text-rose-600 font-bold">Remove</button>}
            </div>
            <label className="flex items-center gap-2 pt-1 font-medium">
              <input type="checkbox" checked={form.termsAccepted} onChange={(e) => setForm({ ...form, termsAccepted: e.target.checked })} />
              I understand CivicConnect is a demonstration portal and agree to the privacy &amp; terms notice.
            </label>
            <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#315B43] text-white font-bold text-sm hover:bg-[#26352B] inline-flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" /> {busy ? 'Creating Account...' : 'Create Citizen Account'}
            </button>
          </form>
          <div className="text-center text-xs text-slate-600 pt-2 border-t">
            Already registered? <Link to="/login" className="font-bold text-[#315B43] underline">Citizen Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CitizenLoginPage: React.FC<{ onAuthSuccess: (u: UserDto, a: string, r: string) => void }> = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('citizen@civicconnect.demo');
  const [password, setPassword] = useState('CitizenGov@2026');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const data = await authApi.login(email, password);
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/citizen');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <DemoDisclaimerBanner />
      <div className="flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="p-6 rounded-2xl bg-[#DDEBDD]/60 flex flex-col justify-between">
            <div>
              <Link to="/"><CivicConnectLogo /></Link>
              <h2 className="text-lg font-extrabold text-[#26352B] mt-6">Citizen Portal</h2>
              <p className="text-xs text-[#26352B]/80 mt-1">Apply for public service templates, upload supporting documents, and report civic issues.</p>
              <button
                type="button"
                onClick={() => { setEmail('citizen@civicconnect.demo'); setPassword('CitizenGov@2026'); setErr(''); }}
                className="w-full mt-5 text-left p-4 rounded-2xl bg-[#FFFFFF] border border-[#315B43]"
              >
                <div className="flex justify-between text-xs font-bold">
                  <span>Demo Citizen Account</span>
                  <span className="px-2 py-0.5 rounded bg-[#315B43] text-white text-[10px]">CITIZEN</span>
                </div>
                <div className="text-xs font-mono mt-1">citizen@civicconnect.demo</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Password: CitizenGov@2026 · Meera Krishnan</div>
              </button>
            </div>
            <div className="text-xs pt-4 border-t border-[#315B43]/15 mt-4">
              Government Administrator? <Link to="/admin/login" className="font-bold text-[#315B43] underline">Open Admin Login</Link>
            </div>
          </div>
          <form onSubmit={submit} className="flex flex-col justify-center space-y-4">
            <h1 className="text-2xl font-extrabold text-[#26352B]">Citizen Sign In</h1>
            {err && <div role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{err}</div>}
            <div><label className="block text-xs font-semibold mb-1">Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Password</label><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" /></div>
            <div className="flex justify-between text-xs">
              <Link to="/forgot-password" className="text-[#315B43] hover:underline">Forgot Password?</Link>
              <Link to="/register" className="font-bold text-[#315B43] hover:underline">Register Citizen Account</Link>
            </div>
            <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#315B43] text-white font-bold text-sm hover:bg-[#26352B] inline-flex items-center justify-center gap-2">
              <LogIn className="w-4 h-4" /> {busy ? 'Signing In...' : 'Sign In as Citizen'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const AdminLoginPage: React.FC<{ onAuthSuccess: (u: UserDto, a: string, r: string) => void }> = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@civicconnect.demo');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const data = await authApi.adminLogin(email.trim(), password);
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/admin');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Admin sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2]">
      <DemoDisclaimerBanner />
      <div className="flex items-center justify-center p-4 py-14">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#DDEBDD] rounded-3xl p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <Link to="/"><CivicConnectLogo compact /></Link>
            <span className="px-3 py-1 rounded-full bg-[#315B43] text-white text-[10px] font-bold inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> GOVERNMENT ADMIN
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#26352B]">Admin Portal Sign In</h1>
            <p className="text-xs text-slate-600 mt-1">Restricted to authorized administrators provisioned by backend configuration.</p>
          </div>
          {err && <div role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{err}</div>}
          <form onSubmit={submit} autoComplete="off" className="space-y-3.5">
            <div><label htmlFor="gov-admin-email" className="block text-xs font-semibold mb-1">Admin Email</label><input id="gov-admin-email" name="gov-admin-email" autoComplete="section-admin username" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" /></div>
            <div>
              <label htmlFor="gov-admin-pwd" className="block text-xs font-semibold mb-1">Password</label>
              <div className="relative">
                <input id="gov-admin-pwd" name="gov-admin-pwd" autoComplete="section-admin current-password" type={showPwd ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter administrator password" className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm" />
                <button type="button" onClick={() => setShowPwd((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#315B43] text-white font-bold text-sm hover:bg-[#26352B]">
              {busy ? 'Verifying...' : 'Sign In as Admin'}
            </button>
          </form>
          <div className="flex justify-between text-xs pt-2 border-t">
            <Link to="/login" className="font-bold text-[#315B43] hover:underline">Citizen Login</Link>
            <Link to="/" className="text-slate-500 hover:underline">Public Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ForgotResetPasswordPage: React.FC<{ mode: 'forgot' | 'reset' }> = ({ mode }) => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      const res = await authApi.forgotPassword(email);
      setMsg(`Reset token generated: ${res.resetTokenPreview}`);
      setToken(res.resetTokenPreview);
    } catch (e: any) { setErr(e.response?.data?.message || 'Error'); }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      await authApi.resetPassword({ token, newPassword, confirmPassword });
      setMsg('Password reset complete. You may sign in now.');
    } catch (e: any) { setErr(e.response?.data?.message || 'Error'); }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#DDEBDD] rounded-3xl p-7 space-y-4">
        <Link to="/"><CivicConnectLogo /></Link>
        <h1 className="text-xl font-extrabold flex items-center gap-2"><KeyRound className="w-5 h-5 text-[#315B43]" />{mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}</h1>
        {msg && <div className="p-3 rounded-xl bg-[#DDEBDD] text-[#315B43] text-xs break-all">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{err}</div>}
        {mode === 'forgot' ? (
          <form onSubmit={handleForgot} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Account email" className="w-full px-3 py-2.5 rounded-xl border text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#315B43] text-white text-sm font-bold">Request Reset Token</button>
            <div className="text-xs text-center"><Link to="/reset-password" className="font-bold text-[#315B43] underline">Proceed to Reset Password</Link></div>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-3">
            <input type="text" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token" className="w-full px-3 py-2.5 rounded-xl border text-sm" />
            <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full px-3 py-2.5 rounded-xl border text-sm" />
            <input type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full px-3 py-2.5 rounded-xl border text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#315B43] text-white text-sm font-bold">Reset Password</button>
          </form>
        )}
      </div>
    </div>
  );
};
