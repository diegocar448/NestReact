/**
 * =============================================================================
 * CONTROLLER DE AUTENTICACAO (auth.controller.ts)
 * =============================================================================
 *
 * Define as rotas HTTP de autenticacao:
 *   POST /api/auth/register — Criar conta (publico)
 *   POST /api/auth/login    — Fazer login e receber token JWT (publico)
 *   GET  /api/auth/profile  — Dados do usuario logado (requer token)
 * =============================================================================
 */
import { Controller, Post, Get, Body, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { Public } from '../common/decorators/public.decorator.js';

@ApiTags('auth')       // Agrupa no Swagger sob a tag "auth"
@Controller('auth')    // Prefixo de rota: /auth
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** POST /auth/register — @Public() dispensa token JWT */
  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /** POST /auth/login — @Public() dispensa token JWT. Retorna { accessToken } */
  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /** GET /auth/profile — Requer token JWT. req.user e populado pelo JwtStrategy */
  @ApiBearerAuth()
  @Get('profile')
  getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.id);
  }
}