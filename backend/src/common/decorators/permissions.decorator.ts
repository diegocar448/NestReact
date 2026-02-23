/**
 * DECORATOR @Permissions() — Restringe acesso por permissao granular.
 * Exemplo: @Permissions('users.create', 'users.update') — exige uma dessas permissoes.
 * O RolesGuard le esse metadado e aplica logica OR (basta ter UMA das permissoes).
 */
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);