import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Sem @Roles() nem @Permissions() = acesso liberado para autenticados
    if (!requiredRoles && !requiredPermissions) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    const userRoleNames: string[] = user.roles?.map((r: any) => r.name) || [];
    const userPermissionNames: string[] = user.permissions || [];

    // Logica OR: basta ter UMA das roles exigidas
    if (requiredRoles?.length) {
      if (requiredRoles.some((role) => userRoleNames.includes(role))) return true;
    }

    // Logica OR: basta ter UMA das permissions exigidas
    if (requiredPermissions?.length) {
      if (requiredPermissions.some((perm) => userPermissionNames.includes(perm))) return true;
    }

    return false;
  }
}