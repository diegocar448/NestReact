/** API de Permissoes — CRUD (CUD requer admin). Nivel mais granular do ACL */
import api from './axios';
import type { Permission, CreatePermissionRequest, UpdatePermissionRequest } from '../types/permission.types';
import type { PaginatedResponse } from '../types/common.types';

export const permissionsApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Permission>>('/permissions', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Permission>(`/permissions/${id}`).then((r) => r.data),

  create: (data: CreatePermissionRequest) =>
    api.post<Permission>('/permissions', data).then((r) => r.data),

  update: (id: string, data: UpdatePermissionRequest) =>
    api.patch<Permission>(`/permissions/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/permissions/${id}`).then((r) => r.data),
};
