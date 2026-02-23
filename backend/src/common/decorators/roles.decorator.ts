/**
 * DECORATOR @Roles() — Restringe acesso por papel do usuario.
 * Exemplo: @Roles('admin', 'manager') — so admin ou manager podem acessar.
 * O RolesGuard le esse metadado e aplica logica OR (basta ter UMA das roles).
 */
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);