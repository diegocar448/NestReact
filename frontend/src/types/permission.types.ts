/**
 * Tipos para o módulo de Permissões — nível mais granular do ACL.
 * Permissões seguem a convenção "modulo.acao" (ex: "users.create", "products.delete").
 * São associadas a Roles (ManyToMany) e, através deles, aos Usuários.
 */

/** Dados de uma permissão retornados pela API */
export interface Permission {
  id: string;
  /** Nome único no formato "modulo.acao" (ex: "users.read") */
  name: string;
  /** Descrição legível para humanos (ex: "Permite ler usuários") */
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Filtros para listagem de permissões */
export interface PermissionFilter {
  name?: string;
}

/** Payload para POST /api/permissions (admin only) */
export interface CreatePermissionRequest {
  name: string;
  description?: string;
}

/** Payload para PATCH /api/permissions/:id (admin only, partial update) */
export interface UpdatePermissionRequest {
  name?: string;
  description?: string;
}
