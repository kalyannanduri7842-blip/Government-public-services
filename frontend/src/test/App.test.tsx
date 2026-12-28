import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from '../pages/PublicPages';
import { AdminLoginPage, CitizenLoginPage, RegisterPage } from '../pages/AuthPages';
import { CivicConnectLogo, DemoDisclaimerBanner, StatusBadge } from '../components/CivicUi';

vi.mock('../components/GovMap', () => ({
  PublicComplaintsMap: () => <div data-testid="gov-map-mock">OpenStreetMap Preview</div>,
  ComplaintPinPicker: () => <div data-testid="pin-picker-mock">Pin Picker</div>,
}));

vi.mock('../services/api', () => ({
  publicApi: {
    stats: vi.fn().mockResolvedValue({
      totalServices: 9,
      totalDepartments: 6,
      totalApplications: 2,
      completedApplications: 1,
      totalComplaints: 2,
      resolvedComplaints: 1,
      totalCitizens: 1,
      popularServices: [],
      departments: [],
      announcements: [],
      mapComplaints: [],
    }),
  },
  authApi: { login: vi.fn(), adminLogin: vi.fn(), register: vi.fn() },
}));

describe('CivicConnect Government & Public Services UI', () => {
  beforeEach(() => localStorage.clear());

  it('renders logo, demonstration disclaimer banner, and status badges', () => {
    render(
      <div>
        <DemoDisclaimerBanner />
        <CivicConnectLogo />
        <StatusBadge status="DOCUMENTS_REQUIRED" />
      </div>
    );
    expect(screen.getByText(/Demonstration Platform:/i)).toBeInTheDocument();
    expect(screen.getByText('DOCUMENTS REQUIRED')).toBeInTheDocument();
  });

  it('renders landing page hero, search bar, and map preview', async () => {
    render(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(await screen.findByText(/Transparent Digital Public Services/i)).toBeInTheDocument();
    expect(screen.getByTestId('gov-map-mock')).toBeInTheDocument();
  });

  it('renders citizen registration without admin role selection', () => {
    render(<MemoryRouter><RegisterPage onAuthSuccess={() => {}} /></MemoryRouter>);
    expect(screen.getByText('Citizen Account Registration')).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /ADMIN/i })).not.toBeInTheDocument();
  });

  it('renders Citizen Login and Admin Login with empty admin password field', () => {
    render(
      <MemoryRouter>
        <CitizenLoginPage onAuthSuccess={() => {}} />
        <AdminLoginPage onAuthSuccess={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByText('Citizen Sign In')).toBeInTheDocument();
    expect(screen.getByText('Admin Portal Sign In')).toBeInTheDocument();
    const pwd = screen.getByLabelText('Password', { selector: '#gov-admin-pwd' }) as HTMLInputElement;
    expect(pwd.value).toBe('');
  });
});
