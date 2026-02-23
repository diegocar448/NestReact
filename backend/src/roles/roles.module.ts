/**
 * Modulo de Roles — Importa PermissionsModule para associar permissoes a roles.
 * Exporta RolesService para uso em outros modulos.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entities/role.entity.js';
import { RolesService } from './roles.service.js';
import { RolesController } from './roles.controller.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role]),
    PermissionsModule,   // Importa para injetar PermissionsService no RolesService
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}