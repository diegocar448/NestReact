/** API de Operacoes — CRUD (CUD requer admin/manager) */
import api from './axios';
import type { Operation, CreateOperationRequest, UpdateOperationRequest } from '../types/operation.types';
import type { PaginatedResponse } from '../types/common.types';

export const operationsApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Operation>>('/operations', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Operation>(`/operations/${id}`).then((r) => r.data),

  create: (data: CreateOperationRequest) =>
    api.post<Operation>('/operations', data).then((r) => r.data),

  update: (id: string, data: UpdateOperationRequest) =>
    api.patch<Operation>(`/operations/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/operations/${id}`).then((r) => r.data),
};
