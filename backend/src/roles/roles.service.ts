/**
 * Service de Roles — CRUD com associacao ManyToMany de permissoes.
 * Usa PermissionsService.findByIds() para converter UUIDs em entidades Permission.
 * Ao salvar, o TypeORM atualiza automaticamente a tabela pivot "role_permissions".
 */
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { FilterRoleDto } from './dto/filter-role.dto.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    private readonly permissionsService: PermissionsService, // Injetado do PermissionsModule
  ) {}

  /** Lista roles com suas permissoes (LEFT JOIN) e paginacao */
  async findAll(query: FilterRoleDto): Promise<PaginatedResult<Role>> {
    const qb = this.roleRepo.createQueryBuilder('role')
      .leftJoinAndSelect('role.permissions', 'permission');
    if (query.name) {
      qb.andWhere('role.name ILIKE :name', { name: `%${query.name}%` });
    }
    return paginate(qb, query, 'role');
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id }, relations: ['permissions'] });
    if (!role) throw new NotFoundException('Role nao encontrada');
    return role;
  }

  /** Cria role e associa permissoes. O .save() popula a tabela pivot automaticamente */
  async create(dto: CreateRoleDto): Promise<Role> {
    const exists = await this.roleRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Role com esse nome ja existe');
    const role = this.roleRepo.create({ name: dto.name, description: dto.description });
    if (dto.permissionIds?.length) {
      role.permissions = await this.permissionsService.findByIds(dto.permissionIds);
    }
    return this.roleRepo.save(role);
  }

  /** Atualiza role — permissionIds substitui TODAS as permissoes (array vazio remove todas) */
  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    if (dto.name && dto.name !== role.name) {
      const exists = await this.roleRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException('Role com esse nome ja existe');
    }
    if (dto.name !== undefined) role.name = dto.name;
    if (dto.description !== undefined) role.description = dto.description;
    if (dto.permissionIds !== undefined) {
      role.permissions = dto.permissionIds.length
        ? await this.permissionsService.findByIds(dto.permissionIds)
        : [];
    }
    return this.roleRepo.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepo.remove(role);
  }
}