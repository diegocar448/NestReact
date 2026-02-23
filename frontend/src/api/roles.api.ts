/** API de Roles — CRUD (CUD requer admin). Roles agrupam permissoes */
import api from './axios';
import type { RoleItem, CreateRoleRequest, UpdateRoleRequest } from '../types/role.types';
import type { PaginatedResponse } from '../types/common.types';

export const rolesApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<RoleItem>>('/roles', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<RoleItem>(`/roles/${id}`).then((r) => r.data),

  create: (data: CreateRoleRequest) =>
    api.post<RoleItem>('/roles', data).then((r) => r.data),

  update: (id: string, data: UpdateRoleRequest) =>
    api.patch<RoleItem>(`/roles/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/roles/${id}`).then((r) => r.data),
};
