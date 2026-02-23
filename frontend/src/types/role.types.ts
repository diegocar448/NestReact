/**
 * Tipos para o módulo de Roles (papéis).
 * Roles agrupam permissões e são associados a usuários (ManyToMany).
 * Hierarquia: User → Role[] → Permission[]
 */
import type { Permission } from './permission.types';

/** Dados de um role retornados pela API (inclui permissões populadas) */
export interface RoleItem {
  id: string;
  name: string;
  description: string | null;
  /** Lista de permissões associadas a este role (via tabela pivot role_permissions) */
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

/** Filtros para listagem de roles */
export interface RoleFilter {
  name?: string;
}

/** Payload para POST /api/roles (admin only) */
export interface CreateRoleRequest {
  name: string;
  description?: string;
  /** UUIDs das permissões a serem associadas ao novo role */
  permissionIds?: string[];
}

/**
 * Payload para PATCH /api/roles/:id (admin only, partial update).
 * Se permissionIds for enviado, substitui completamente as permissões do role.
 */
export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissionIds?: string[];
}
