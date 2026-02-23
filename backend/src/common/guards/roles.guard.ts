/**
 * =============================================================================
 * GUARD DE AUTORIZACAO POR ROLES E PERMISSIONS (roles.guard.ts)
 * =============================================================================
 *
 * Guard GLOBAL que verifica se o usuario autenticado tem as roles ou permissoes
 * necessarias para acessar a rota. Executa APOS o JwtAuthGuard.
 *
 * LOGICA DE DECISAO:
 *   1. Se a rota NAO tem @Roles() nem @Permissions() → libera (qualquer autenticado)
 *   2. Se tem @Roles() → verifica se o usuario tem PELO MENOS UMA das roles (OR)
 *   3. Se tem @Permissions() → verifica se o usuario tem PELO MENOS UMA (OR)
 *   4. Se nenhuma condicao e atendida → retorna false (403 Forbidden)
 *
 * IMPORTANTE: A logica e OR (basta uma), nao AND (todas).
 * =============================================================================
 */
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Le os metadados @Roles() e @Permissions() definidos na rota
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Sem @Roles() nem @Permissions() = rota aberta para qualquer usuario autenticado
    if (!requiredRoles && !requiredPermissions) return true;

    // Extrai o usuario do request (populado pelo JwtAuthGuard/JwtStrategy)
    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    // Extrai os nomes das roles e permissoes do usuario logado
    const userRoleNames: string[] = user.roles?.map((r: any) => r.name) || [];
    const userPermissionNames: string[] = user.permissions || [];

    // Logica OR: basta ter UMA das roles exigidas para acessar
    if (requiredRoles?.length) {
      if (requiredRoles.some((role) => userRoleNames.includes(role))) return true;
    }

    // Logica OR: basta ter UMA das permissions exigidas para acessar
    if (requiredPermissions?.length) {
      if (requiredPermissions.some((perm) => userPermissionNames.includes(perm))) return true;
    }

    // Nenhuma role nem permissao correspondeu → acesso negado (403 Forbidden)
    return false;
  }
}