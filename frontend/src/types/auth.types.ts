/**
 * Tipos relacionados à autenticação e ao usuário logado.
 * Estes tipos espelham as respostas da API de auth no backend.
 */

/** Representação simplificada de um Role (apenas id e nome) */
export interface UserRole {
  id: string;
  name: string;
}

/**
 * Dados do usuário autenticado.
 * - roles: lista de roles (objetos com id e name)
 * - permissions: lista flat de strings (ex: "users.create", "products.read")
 *   Essas permissions vêm já "achatadas" pelo backend (todas as permissions de todos os roles).
 */
export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  /** Permissões únicas do usuário, extraídas de todos os seus roles */
  permissions: string[];
  isActive?: boolean;
}

/** Payload enviado para POST /api/auth/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Payload enviado para POST /api/auth/register */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/**
 * Resposta retornada pelo backend após login ou registro bem-sucedido.
 * O accessToken é um JWT que deve ser armazenado no localStorage
 * e enviado no header Authorization: Bearer <token> em todas as requisições.
 */
export interface AuthResponse {
  accessToken: string;
  user: User;
}
