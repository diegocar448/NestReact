/** API de Categorias — CRUD (CUD requer admin/manager) */
import api from './axios';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../types/category.types';
import type { PaginatedResponse } from '../types/common.types';

export const categoriesApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Category>>('/categories', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Category>(`/categories/${id}`).then((r) => r.data),

  create: (data: CreateCategoryRequest) =>
    api.post<Category>('/categories', data).then((r) => r.data),

  update: (id: string, data: UpdateCategoryRequest) =>
    api.patch<Category>(`/categories/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/categories/${id}`).then((r) => r.data),
};
