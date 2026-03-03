/**
 * =============================================================================
 * SERVICE DE AUTENTICACAO (auth.service.ts)
 * =============================================================================
 *
 * Contem a logica de negocios de autenticacao: registro, login e perfil.
 *
 * FLUXO DE LOGIN:
 *   1. Busca usuario por email no banco (com roles e permissoes)
 *   2. Verifica se a conta esta ativa
 *   3. Compara a senha digitada com o hash bcrypt armazenado
 *   4. Se tudo valido, gera e retorna um token JWT
 *
 * SEGURANCA:
 *   - Nunca retorna a senha nos responses (o campo tem select: false na entidade)
 *   - Usa bcrypt.compare() que e resistente a timing attacks
 *   - Mensagem de erro generica ("Invalid credentials") para nao revelar se o email existe
 * =============================================================================
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,   // Servico de usuarios para buscar/criar
    private readonly jwtService: JwtService,         // Servico para gerar tokens JWT
  ) {}

  /** Registra um novo usuario. A senha e criptografada no UsersService.create() */
  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    // Retorna apenas dados seguros (sem senha)
    return { id: user.id, name: user.name, email: user.email, roles: user.roles || [] };
  }

  /** Autentica o usuario e retorna um token JWT */
  async login(dto: LoginDto) {
    // Busca usuario com roles e permissoes (para popular o token)
    const user = await this.usersService.findByEmailWithPermissions(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is deactivated');

    // bcrypt.compare() compara a senha em texto puro com o hash armazenado
    // E seguro contra timing attacks (tempo constante)
    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    // Payload do JWT: sub (subject = ID do usuario) e email
    const payload = { sub: user.id, email: user.email };
    // jwtService.sign() gera o token assinado com a chave secreta
    return { accessToken: this.jwtService.sign(payload) };
  }

  /** Retorna os dados do perfil do usuario logado com suas roles e permissoes */
  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);

    // Coleta permissoes de todas as roles (Set evita duplicatas)
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => permissions.add(perm.name));
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      roles: user.roles?.map((r) => ({ id: r.id, name: r.name })) || [],
      permissions: Array.from(permissions),
    };
  }
}