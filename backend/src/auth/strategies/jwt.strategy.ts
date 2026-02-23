/**
 * =============================================================================
 * ESTRATEGIA JWT (jwt.strategy.ts)
 * =============================================================================
 *
 * Valida tokens JWT enviados no header "Authorization: Bearer <token>".
 *
 * FLUXO:
 *   1. Passport extrai o token do header Authorization
 *   2. Verifica assinatura e expiracao do token com a secretOrKey
 *   3. Se valido, chama validate() com o payload decodificado
 *   4. validate() busca o usuario no banco e monta o objeto req.user
 *   5. Se usuario nao existe ou esta inativo → 401 Unauthorized
 * =============================================================================
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';

/** Estrutura do payload dentro do token JWT (sub = ID do usuario) */
interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      // Extrai o token do header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // false = rejeita tokens expirados (seguranca)
      ignoreExpiration: false,
      // Chave secreta para verificar a assinatura do token
      secretOrKey: process.env.JWT_SECRET || 'nestreact-jwt-secret',
    });
  }

  /**
   * Chamado automaticamente apos o Passport verificar que o token e valido.
   * O objeto retornado sera injetado em req.user em todos os controllers.
   */
  async validate(payload: JwtPayload) {
    // Busca o usuario no banco com suas roles e permissoes (eager loading)
    const user = await this.usersService.findByEmailWithPermissions(payload.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // Coleta todas as permissoes de todas as roles do usuario (sem duplicatas)
    // Set evita duplicatas caso duas roles tenham a mesma permissao
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => {
        permissions.add(perm.name);
      });
    });

    // Retorna o objeto que estara disponivel em req.user
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles || [],
      permissions: Array.from(permissions),
    };
  }
}