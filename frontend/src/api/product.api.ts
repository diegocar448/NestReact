/** API de Produtos — CRUD (CUD requer admin/manager) */
import api from './axios';
import type { Product, CreateProductRequest, UpdateProductRequest } from '../types/product.types';
import type { PaginatedResponse } from '../types/common.types';

export const productsApi = {
  getAll: (params: Record<string, any>) =>
    api.get<PaginatedResponse<Product>>('/products', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Product>(`/products/${id}`).then((r) => r.data),

  create: (data: CreateProductRequest) =>
    api.post<Product>('/products', data).then((r) => r.data),

  update: (id: string, data: UpdateProductRequest) =>
    api.patch<Product>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/products/${id}`).then((r) => r.data),
};
