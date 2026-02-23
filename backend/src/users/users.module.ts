/**
 * Modulo de Usuarios — Registra User e Role como entidades do TypeORM.
 * Importa Role porque o UsersService precisa do roleRepository para associar roles.
 * Exporta UsersService para uso no AuthModule (login, registro, perfil).
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role])], // Registra repositorios para User e Role
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],  // Exporta para uso em AuthModule
})
export class UsersModule {}