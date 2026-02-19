import type { UserRole } from './auth.types';

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserFilter {
  name?: string;
  email?: string;
  role?: string;
  isActive?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  roleIds?: string[];
}

export interface UpdateUserRequest {
  name?: string;
  isActive?: boolean;
  roleIds?: string[];
}
