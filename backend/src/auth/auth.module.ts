/**
 * =============================================================================
 * MODULO DE AUTENTICACAO (auth.module.ts)
 * =============================================================================
 *
 * Configura o sistema de autenticacao JWT com Passport.
 * Importa o UsersModule para acessar o servico de usuarios (busca por email, etc.)
 * e registra o JwtModule com a chave secreta e tempo de expiracao do token.
 * =============================================================================
 */
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [
    UsersModule,       // Acesso ao UsersService (buscar usuario por email, criar, etc.)
    PassportModule,    // Framework de autenticacao que integra estrategias (JWT, Local, etc.)
    JwtModule.register({
      // Chave secreta para assinar tokens. Em producao, use variavel de ambiente!
      secret: process.env.JWT_SECRET || 'nestreact-jwt-secret',
      // Token expira em 1 dia (configuravel via variavel de ambiente)
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],  // JwtStrategy e registrada automaticamente no Passport
})
export class AuthModule {}