/** API de Usuarios — CRUD administrativo (requer role admin) */
import api from './axios';
import type { UserListItem, UpdateUserRequest, CreateUserRequest } from '../types/user.types';
import type { PaginatedResponse } from '../types/common.types';

export const usersApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<UserListItem>>('/users', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<UserListItem>(`/users/${id}`).then((r) => r.data),

  create: (data: CreateUserRequest) =>
    api.post<UserListItem>('/users', data).then((r) => r.data),

  update: (id: string, data: UpdateUserRequest) =>
    api.patch<UserListItem>(`/users/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/users/${id}`).then((r) => r.data),
};
