import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { authApi } from './services/api';
import type { UserDto } from './types/gov';
import {
  AboutAndContactPage,
  LandingPage,
  PublicAnnouncementsPage,
  PublicServicesPage,
  TrackRequestPage,
} from './pages/PublicPages';
import { AdminLoginPage, CitizenLoginPage, ForgotResetPasswordPage, RegisterPage } from './pages/AuthPages';
import { CitizenDashboardPage } from './pages/CitizenDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export const App: React.FC = () => {
  const [user, setUser] = useState<UserDto | null>(() => {
    try {
      const raw = localStorage.getItem('ccg_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const handleAuth = (u: UserDto, access: string, refresh: string) => {
    localStorage.setItem('ccg_access_token', access);
    localStorage.setItem('ccg_refresh_token', refresh);
    localStorage.setItem('ccg_user', JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    authApi.logout();
    localStorage.removeItem('ccg_access_token');
    localStorage.removeItem('ccg_refresh_token');
    localStorage.removeItem('ccg_user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/services" element={<PublicServicesPage />} />
        <Route path="/track" element={<TrackRequestPage />} />
        <Route path="/announcements" element={<PublicAnnouncementsPage />} />
        <Route path="/about" element={<AboutAndContactPage section="about" />} />
        <Route path="/contact" element={<AboutAndContactPage section="contact" />} />
        <Route path="/register" element={<RegisterPage onAuthSuccess={handleAuth} />} />
        <Route path="/login" element={<CitizenLoginPage onAuthSuccess={handleAuth} />} />
        <Route path="/admin/login" element={<AdminLoginPage onAuthSuccess={handleAuth} />} />
        <Route path="/forgot-password" element={<ForgotResetPasswordPage mode="forgot" />} />
        <Route path="/reset-password" element={<ForgotResetPasswordPage mode="reset" />} />
        <Route
          path="/citizen/apply/:serviceId"
          element={user?.role === 'CITIZEN' ? <CitizenDashboardPage user={user} onUserChange={(u) => { localStorage.setItem('ccg_user', JSON.stringify(u)); setUser(u); }} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/citizen/*"
          element={user?.role === 'CITIZEN' ? <CitizenDashboardPage user={user} onUserChange={(u) => { localStorage.setItem('ccg_user', JSON.stringify(u)); setUser(u); }} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/admin/*"
          element={user?.role === 'ADMIN' ? <AdminDashboardPage user={user} onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
