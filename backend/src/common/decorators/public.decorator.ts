/**
 * =============================================================================
 * DECORATOR @Public() (public.decorator.ts)
 * =============================================================================
 *
 * Marca uma rota como PUBLICA, dispensando autenticacao JWT.
 * Por padrao, TODAS as rotas exigem token JWT (por causa do JwtAuthGuard global).
 * Use @Public() em rotas que devem ser acessiveis sem login, como:
 *   - POST /auth/login (fazer login)
 *   - POST /auth/register (criar conta)
 *
 * COMO FUNCIONA:
 *   1. @Public() adiciona um metadado { isPublic: true } na rota
 *   2. O JwtAuthGuard verifica esse metadado antes de exigir o token
 *   3. Se isPublic === true, o guard libera o acesso sem autenticacao
 * =============================================================================
 */
import { SetMetadata } from '@nestjs/common';

// Chave usada para armazenar/buscar o metadado no Reflector do NestJS
export const IS_PUBLIC_KEY = 'isPublic';

// Decorator factory que adiciona o metadado isPublic: true na rota
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);