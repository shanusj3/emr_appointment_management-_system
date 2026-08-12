import { Request } from 'express';

export type UserRole = 'superadmin' | 'receptionist' | 'doctor';

export interface UserPayload {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  doctorId?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
  meta?: {
    page?: number;
    limit?: number;
    totalItems?: number;
    totalPages?: number;
  };
}

export interface PaginationQuery {
  page?: string | number;
  limit?: string | number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
