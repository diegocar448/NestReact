import type { Category } from './category.types';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  isActive: boolean;
  categoryId: string;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilter {
  name?: string;
  categoryId?: string;
  isActive?: string;
  priceMin?: string;
  priceMax?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  isActive?: boolean;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  isActive?: boolean;
}
