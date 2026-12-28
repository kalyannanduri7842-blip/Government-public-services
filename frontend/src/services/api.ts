import axios from 'axios';
import type {
  AdminAnalyticsDto,
  AnnouncementDto,
  ApplicationDto,
  AuditLogDto,
  CitizenDirectoryDto,
  ComplaintDto,
  ComplaintImgDto,
  ContactMessageDto,
  DepartmentDto,
  FeedbackDto,
  NotificationDto,
  PublicPortalStatsDto,
  PublicTrackResultDto,
  ServiceDto,
  UserDto,
} from '../types/gov';

const SKIP_AUTH = [
  '/auth/login',
  '/auth/admin/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/public/',
  '/files/poster/',
];

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const url = config.url || '';
  if (!SKIP_AUTH.some((p) => url.startsWith(p))) {
    const token = localStorage.getItem('ccg_access_token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig?._retry && !String(orig?.url || '').includes('/auth/')) {
      orig._retry = true;
      const refreshToken = localStorage.getItem('ccg_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const d = res.data?.data;
          if (d?.accessToken) {
            localStorage.setItem('ccg_access_token', d.accessToken);
            localStorage.setItem('ccg_refresh_token', d.refreshToken);
            localStorage.setItem('ccg_user', JSON.stringify(d.user));
            orig.headers.Authorization = `Bearer ${d.accessToken}`;
            return apiClient(orig);
          }
        } catch {
          localStorage.removeItem('ccg_access_token');
          localStorage.removeItem('ccg_refresh_token');
          localStorage.removeItem('ccg_user');
        }
      }
    }
    return Promise.reject(err);
  }
);

export async function fetchAuthorizedBlobUrl(url: string): Promise<string> {
  const res = await apiClient.get(url.replace(/^\/api\/v1/, ''), { responseType: 'blob' });
  return URL.createObjectURL(res.data);
}

export const authApi = {
  register: (payload: any) => apiClient.post('/auth/register', payload).then((r) => r.data.data),
  registerWithPhoto: (form: FormData) =>
    apiClient.post('/auth/register-with-photo', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
  login: (email: string, password: string) => apiClient.post('/auth/login', { email, password }).then((r) => r.data.data),
  adminLogin: (email: string, password: string) => apiClient.post('/auth/admin/login', { email, password }).then((r) => r.data.data),
  logout: () => apiClient.post('/auth/logout').catch(() => undefined),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data.data),
  resetPassword: (payload: any) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),
};

export const publicApi = {
  stats: (): Promise<PublicPortalStatsDto> => apiClient.get('/public/stats').then((r) => r.data.data),
  departments: (): Promise<DepartmentDto[]> => apiClient.get('/public/departments').then((r) => r.data.data),
  services: (params?: Record<string, any>): Promise<ServiceDto[]> =>
    apiClient.get('/public/services', { params }).then((r) => r.data.data),
  serviceById: (id: number): Promise<ServiceDto> => apiClient.get(`/public/services/${id}`).then((r) => r.data.data),
  announcements: (): Promise<AnnouncementDto[]> => apiClient.get('/public/announcements').then((r) => r.data.data),
  track: (refNumber: string): Promise<PublicTrackResultDto> =>
    apiClient.get(`/public/track/${encodeURIComponent(refNumber)}`).then((r) => r.data.data),
  contact: (payload: any): Promise<ContactMessageDto> => apiClient.post('/public/contact', payload).then((r) => r.data.data),
};

export const citizenApi = {
  profile: (): Promise<UserDto> => apiClient.get('/citizen/profile').then((r) => r.data.data),
  updateProfile: (payload: any): Promise<UserDto> => apiClient.put('/citizen/profile', payload).then((r) => r.data.data),
  uploadProfilePhoto: (file: File): Promise<UserDto> => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/citizen/profile/photo', fd).then((r) => r.data.data);
  },
  removeProfilePhoto: (): Promise<UserDto> => apiClient.delete('/citizen/profile/photo').then((r) => r.data.data),
  uploadDocument: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/citizen/files/document', fd).then((r) => r.data.data);
  },
  uploadComplaintPhotos: (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    return apiClient.post('/citizen/files/complaint-photos', fd).then((r) => r.data.data);
  },
  submitApplication: (payload: any): Promise<ApplicationDto> => apiClient.post('/citizen/applications', payload).then((r) => r.data.data),
  myApplications: (): Promise<ApplicationDto[]> => apiClient.get('/citizen/applications').then((r) => r.data.data),
  myApplicationDetail: (id: number): Promise<ApplicationDto> => apiClient.get(`/citizen/applications/${id}`).then((r) => r.data.data),
  addDocument: (id: number, payload: { fileId: number; documentLabel: string }): Promise<ApplicationDto> =>
    apiClient.post(`/citizen/applications/${id}/documents`, payload).then((r) => r.data.data),
  cancelApplication: (id: number): Promise<ApplicationDto> => apiClient.post(`/citizen/applications/${id}/cancel`).then((r) => r.data.data),
  createComplaint: (payload: any): Promise<ComplaintDto> => apiClient.post('/citizen/complaints', payload).then((r) => r.data.data),
  myComplaints: (): Promise<ComplaintDto[]> => apiClient.get('/citizen/complaints').then((r) => r.data.data),
  myComplaintDetail: (id: number): Promise<ComplaintDto> => apiClient.get(`/citizen/complaints/${id}`).then((r) => r.data.data),
  reopenComplaint: (id: number, reason: string): Promise<ComplaintDto> =>
    apiClient.post(`/citizen/complaints/${id}/reopen`, { reason }).then((r) => r.data.data),
  submitFeedback: (payload: any): Promise<FeedbackDto> => apiClient.post('/citizen/feedback', payload).then((r) => r.data.data),
  myFeedback: (): Promise<FeedbackDto[]> => apiClient.get('/citizen/feedback').then((r) => r.data.data),
};

export const adminApi = {
  analytics: (): Promise<AdminAnalyticsDto> => apiClient.get('/admin/analytics').then((r) => r.data.data),
  departments: (): Promise<DepartmentDto[]> => apiClient.get('/admin/departments').then((r) => r.data.data),
  createDepartment: (payload: any): Promise<DepartmentDto> => apiClient.post('/admin/departments', payload).then((r) => r.data.data),
  updateDepartment: (id: number, payload: any): Promise<DepartmentDto> => apiClient.put(`/admin/departments/${id}`, payload).then((r) => r.data.data),
  services: (): Promise<ServiceDto[]> => apiClient.get('/admin/services').then((r) => r.data.data),
  createService: (payload: any): Promise<ServiceDto> => apiClient.post('/admin/services', payload).then((r) => r.data.data),
  updateService: (id: number, payload: any): Promise<ServiceDto> => apiClient.put(`/admin/services/${id}`, payload).then((r) => r.data.data),
  applications: (params?: Record<string, any>): Promise<ApplicationDto[]> =>
    apiClient.get('/admin/applications', { params }).then((r) => r.data.data),
  updateApplicationStatus: (id: number, payload: any): Promise<ApplicationDto> =>
    apiClient.patch(`/admin/applications/${id}/status`, payload).then((r) => r.data.data),
  complaints: (params?: Record<string, any>): Promise<ComplaintDto[]> =>
    apiClient.get('/admin/complaints', { params }).then((r) => r.data.data),
  assignComplaint: (id: number, payload: any): Promise<ComplaintDto> =>
    apiClient.post(`/admin/complaints/${id}/assign`, payload).then((r) => r.data.data),
  updateComplaintStatus: (id: number, payload: any): Promise<ComplaintDto> =>
    apiClient.patch(`/admin/complaints/${id}/status`, payload).then((r) => r.data.data),
  uploadResolutionPhoto: (id: number, file: File, caption?: string): Promise<ComplaintImgDto> => {
    const fd = new FormData();
    fd.append('file', file);
    if (caption) fd.append('caption', caption);
    return apiClient.post(`/admin/complaints/${id}/resolution-photo`, fd).then((r) => r.data.data);
  },
  citizens: (q?: string): Promise<CitizenDirectoryDto[]> => apiClient.get('/admin/citizens', { params: { q } }).then((r) => r.data.data),
  toggleCitizenActive: (id: number): Promise<CitizenDirectoryDto> =>
    apiClient.patch(`/admin/citizens/${id}/toggle-active`).then((r) => r.data.data),
  announcements: (): Promise<AnnouncementDto[]> => apiClient.get('/admin/announcements').then((r) => r.data.data),
  uploadPoster: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/admin/announcements/poster', fd).then((r) => r.data.data);
  },
  createAnnouncement: (payload: any): Promise<AnnouncementDto> =>
    apiClient.post('/admin/announcements', payload).then((r) => r.data.data),
  updateAnnouncement: (id: number, payload: any): Promise<AnnouncementDto> =>
    apiClient.put(`/admin/announcements/${id}`, payload).then((r) => r.data.data),
  toggleArchiveAnnouncement: (id: number): Promise<AnnouncementDto> =>
    apiClient.patch(`/admin/announcements/${id}/toggle-archive`).then((r) => r.data.data),
  contactMessages: (): Promise<ContactMessageDto[]> => apiClient.get('/admin/contact-messages').then((r) => r.data.data),
  resolveContact: (id: number, payload: any): Promise<ContactMessageDto> =>
    apiClient.patch(`/admin/contact-messages/${id}`, payload).then((r) => r.data.data),
  auditLogs: (): Promise<AuditLogDto[]> => apiClient.get('/admin/audit-logs').then((r) => r.data.data),
};

export const notificationsApi = {
  list: (): Promise<NotificationDto[]> => apiClient.get('/notifications').then((r) => r.data.data),
  unreadCount: (): Promise<number> => apiClient.get('/notifications/unread-count').then((r) => r.data.data.count),
  markRead: (id: number): Promise<NotificationDto> => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: (): Promise<void> => apiClient.patch('/notifications/read-all').then(() => undefined),
};
