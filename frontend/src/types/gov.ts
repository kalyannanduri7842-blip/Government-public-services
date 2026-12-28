export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'DOCUMENTS_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED';

export type ComplaintStatus =
  | 'REPORTED'
  | 'ACKNOWLEDGED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED';

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: 'CITIZEN' | 'ADMIN';
  dateOfBirth?: string | null;
  gender?: string | null;
  address: string;
  city: string;
  stateName: string;
  pinCode: string;
  profilePhotoUrl?: string | null;
  preferredLanguage: string;
  occupation?: string | null;
  emergencyContact?: string | null;
  notificationsEnabled: boolean;
  active: boolean;
  createdAt: string;
}

export interface DepartmentDto {
  id: number;
  code: string;
  name: string;
  categoryTag: string;
  description: string;
  contactEmail: string;
  helplineNumber: string;
  active: boolean;
  serviceCount: number;
  applicationCount: number;
  complaintCount: number;
}

export interface ServiceFieldDto {
  id: number;
  fieldKey: string;
  fieldLabel: string;
  fieldType: 'TEXT' | 'NUMBER' | 'DATE' | 'SELECT' | 'TEXTAREA';
  required: boolean;
  placeholder?: string | null;
  optionsCsv?: string | null;
  sortOrder: number;
}

export interface ServiceDto {
  id: number;
  departmentId: number;
  departmentName: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  eligibilityRequirements: string;
  requiredDocuments: string;
  processingDays: number;
  processingInfo: string;
  feeAmount: number;
  published: boolean;
  active: boolean;
  formFields: ServiceFieldDto[];
}

export interface DocumentItemDto {
  id: number;
  fileId: number;
  documentLabel: string;
  originalFilename: string;
  downloadUrl: string;
  createdAt: string;
}

export interface StatusHistoryDto {
  id: number;
  previousStatus?: string | null;
  newStatus: string;
  changedByName: string;
  changedByRole: string;
  publicRemarks?: string | null;
  internalNotes?: string | null;
  changedAt: string;
}

export interface FeedbackDto {
  id: number;
  entityType: 'APPLICATION' | 'COMPLAINT';
  entityId: number;
  referenceNumber: string;
  citizenName: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface ApplicationDto {
  id: number;
  referenceNumber: string;
  serviceId: number;
  serviceName: string;
  departmentId: number;
  departmentName: string;
  citizenId: number;
  citizenName: string;
  citizenEmail?: string | null;
  citizenMobile?: string | null;
  formData: Record<string, any>;
  citizenNotes?: string | null;
  status: ApplicationStatus;
  adminRemarks?: string | null;
  submittedAt: string;
  dueAt?: string | null;
  completedAt?: string | null;
  updatedAt: string;
  documents: DocumentItemDto[];
  statusHistory: StatusHistoryDto[];
  feedback?: FeedbackDto | null;
}

export interface ComplaintImgDto {
  id: number;
  fileId: number;
  imageType: 'REPORTED' | 'RESOLUTION';
  originalFilename: string;
  downloadUrl: string;
  caption?: string | null;
  createdAt: string;
}

export interface ComplaintDto {
  id: number;
  referenceNumber: string;
  category: string;
  departmentId?: number | null;
  departmentName?: string | null;
  assignedStaffName?: string | null;
  title: string;
  description: string;
  address: string;
  city: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: ComplaintStatus;
  publicRemarks?: string | null;
  citizenName: string;
  citizenEmail?: string | null;
  citizenMobile?: string | null;
  reportedAt: string;
  dueAt?: string | null;
  resolvedAt?: string | null;
  updatedAt: string;
  images: ComplaintImgDto[];
  statusHistory: StatusHistoryDto[];
  feedback?: FeedbackDto | null;
}

export interface PublicMapComplaintDto {
  id: number;
  referenceNumber: string;
  category: string;
  title: string;
  city: string;
  latitude: number;
  longitude: number;
  priority: string;
  status: string;
  departmentName?: string | null;
  reportedAt: string;
  updatedAt: string;
}

export interface AnnouncementDto {
  id: number;
  title: string;
  description: string;
  departmentId?: number | null;
  departmentName?: string | null;
  posterUrl?: string | null;
  important: boolean;
  published: boolean;
  archived: boolean;
  publishDate: string;
  expiryDate?: string | null;
  createdAt: string;
}

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: string;
  entityType?: string | null;
  entityId?: number | null;
  referenceNumber?: string | null;
  read: boolean;
  createdAt: string;
}

export interface PublicTrackResultDto {
  referenceNumber: string;
  kind: 'APPLICATION' | 'COMPLAINT';
  titleOrService: string;
  departmentName: string;
  status: string;
  latestRemark?: string | null;
  submittedAt: string;
  updatedAt: string;
  timeline: StatusHistoryDto[];
}

export interface ContactMessageDto {
  id: number;
  referenceCode: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  adminReply?: string | null;
  createdAt: string;
}

export interface PublicPortalStatsDto {
  totalServices: number;
  totalDepartments: number;
  totalApplications: number;
  completedApplications: number;
  totalComplaints: number;
  resolvedComplaints: number;
  totalCitizens: number;
  popularServices: ServiceDto[];
  departments: DepartmentDto[];
  announcements: AnnouncementDto[];
  mapComplaints: PublicMapComplaintDto[];
}

export interface CitizenDirectoryDto {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  city: string;
  stateName: string;
  pinCode: string;
  active: boolean;
  applicationCount: number;
  complaintCount: number;
  createdAt: string;
}

export interface AdminAnalyticsDto {
  totalCitizens: number;
  newRegistrations30d: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  completedApplications: number;
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  overdueRequests: number;
  monthlyApplications: Array<{ month: string; submitted: number; completed: number }>;
  applicationsByDepartment: Array<{ department: string; count: number }>;
  complaintCategories: Array<{ category: string; count: number }>;
  applicationStatusDist: Array<{ status: string; count: number }>;
  complaintResolutionTrends: Array<{ month: string; reported: number; resolved: number }>;
  serviceDemand: Array<{ service: string; applications: number }>;
}

export interface AuditLogDto {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: string | null;
  createdAt: string;
}
