/**
 * =============================================================================
 * GUARD DE AUTENTICACAO JWT (jwt-auth.guard.ts)
 * =============================================================================
 *
 * Guard GLOBAL que protege TODAS as rotas com autenticacao JWT.
 * Registrado como APP_GUARD no AppModule, executa antes de cada requisicao.
 *
 * FLUXO:
 *   1. Verifica se a rota tem o decorator @Public() (metadado isPublic)
 *   2. Se @Public() presente → libera acesso sem token
 *   3. Se nao → delega ao Passport para validar o token JWT (JwtStrategy)
 *   4. Token invalido/ausente → retorna 401 Unauthorized
 * =============================================================================
 */
import { ExecutionContext, Injectable } from '@nestjs/common';

// AuthGuard('jwt') — Guard do Passport que usa a estrategia 'jwt' (JwtStrategy)
import { AuthGuard } from '@nestjs/passport';

// Reflector — Utilitario do NestJS para ler metadados definidos por decorators
import { Reflector } from '@nestjs/core';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Decide se a requisicao pode prosseguir.
   * getAllAndOverride busca o metadado isPublic no handler (metodo) e na classe (controller).
   */
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),   // Metodo do controller (ex: login())
      context.getClass(),     // Classe do controller (ex: AuthController)
    ]);
    if (isPublic) return true;   // Rotas @Public() passam direto sem token
    return super.canActivate(context); // Delega ao Passport para validar o JWT
  }
}