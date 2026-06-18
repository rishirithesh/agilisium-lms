import { Role, CourseStatus } from '@prisma/client';

export type UserRole = Role;

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type CourseStatusType = CourseStatus;

export interface ProgressData {
  moduleProgressPercent: number;
  sessionProgressPercent: number;
  videoWatchPercent: number;
  assignmentScorePercent: number;
  assessmentScorePercent: number;
  attendancePercent: number;
}

export interface CertificateData {
  studentName: string;
  studentEmail: string;
  courseName: string;
  courseId: string;
  completionDate: Date;
  certificateId: string;
  passingScore: number;
  companyLogo?: string;
  companySignature?: string;
  qrCode: string;
}

export interface NotificationPayload {
  to: string;
  subject: string;
  body: string;
  template?: 'video' | 'assignment' | 'assessment' | 'deadline' | 'results' | 'certificate';
  data?: Record<string, any>;
}

export interface JobPayload {
  type: 'video-expiration' | 'assignment-expiration' | 'assessment-expiration' | 'certificate-generation' | 'email-notification';
  data: Record<string, any>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
