/**
 * Tipos para o módulo de Produtos.
 * Cada produto pertence a uma categoria (relação ManyToOne: Product → Category).
 */
import type { Category } from './category.types';

/** Dados de um produto retornados pela API (inclui o objeto category populado) */
export interface Product {
  id: string;
  name: string;
  description: string | null;
  /** Preço com 2 casas decimais (decimal(10,2) no banco) */
  price: number;
  isActive: boolean;
  /** FK para a categoria — UUID da categoria pai */
  categoryId: string;
  /** Objeto Category populado via JOIN (eager relation no backend) */
  category: Category;
  createdAt: string;
  updatedAt: string;
}

/**
 * Filtros para listagem de produtos (todos opcionais).
 * priceMin/priceMax são strings porque vêm de query params.
 */
export interface ProductFilter {
  name?: string;
  categoryId?: string;
  isActive?: string;
  priceMin?: string;
  priceMax?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

/** Payload para POST /api/products — categoryId é obrigatório */
export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  /** UUID da categoria — deve existir no banco */
  categoryId: string;
  isActive?: boolean;
}

/** Payload para PATCH /api/products/:id (partial update) */
export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  isActive?: boolean;
}
