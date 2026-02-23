/**
 * Tipos para o módulo de gerenciamento de Usuários (CRUD admin).
 * Separados dos tipos de auth porque representam a visão administrativa,
 * com mais campos (createdAt, updatedAt) e filtros avançados.
 */
import type { UserRole } from './auth.types';

/** Dados de um usuário retornados na listagem (GET /api/users) */
export interface UserListItem {
  id: string;
  name: string;
  email: string;
  /** Roles associados ao usuário (relação ManyToMany no backend) */
  roles: UserRole[];
  /** Se false, usuário está desativado (soft delete) */
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Filtros disponíveis para busca de usuários.
 * Todos os campos são opcionais — o backend aplica WHERE apenas nos campos preenchidos.
 * Nota: isActive é string ("true"/"false") porque vem de query params.
 */
export interface UserFilter {
  name?: string;
  email?: string;
  role?: string;
  isActive?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

/** Payload para POST /api/users — criar novo usuário (admin only) */
export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  /** UUIDs dos roles a serem associados ao novo usuário */
  roleIds?: string[];
}

/**
 * Payload para PATCH /api/users/:id — atualizar usuário existente.
 * Nota: email e password NÃO podem ser alterados por este endpoint.
 * Todos os campos são opcionais (partial update).
 */
export interface UpdateUserRequest {
  name?: string;
  isActive?: boolean;
  /** UUIDs dos roles — substitui completamente os roles atuais */
  roleIds?: string[];
}
