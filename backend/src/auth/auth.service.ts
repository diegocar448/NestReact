import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    return { id: user.id, name: user.name, email: user.email, roles: user.roles || [] };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPermissions(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is deactivated');

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email };
    return { accessToken: this.jwtService.sign(payload) };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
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