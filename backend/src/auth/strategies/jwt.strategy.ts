import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'nestreact-jwt-secret',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findByEmailWithPermissions(payload.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // Flatten permissions from all roles into a single array
    const permissions = new Set<string>();
    user.roles?.forEach((role) => {
      role.permissions?.forEach((perm) => {
        permissions.add(perm.name);
      });
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles || [],
      permissions: Array.from(permissions),
    };
  }
}