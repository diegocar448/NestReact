/**
 * Tipos para o módulo de Categorias.
 * Categorias agrupam produtos (relação OneToMany: Category → Product[]).
 */

/** Dados de uma categoria retornados pela API */
export interface Category {
  id: string;
  name: string;
  /** Descrição opcional — pode ser null se não informada */
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Filtros para listagem de categorias (todos opcionais) */
export interface CategoryFilter {
  name?: string;
  /** String "true"/"false" — convertido de query param */
  isActive?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

/** Payload para POST /api/categories */
export interface CreateCategoryRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}

/** Payload para PATCH /api/categories/:id (partial update) */
export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}
