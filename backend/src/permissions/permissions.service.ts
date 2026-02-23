/**
 * Service de Permissoes — CRUD com validacao de unicidade do nome.
 * Na atualizacao, verifica se o novo nome ja existe antes de salvar.
 */
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';
import { FilterPermissionDto } from './dto/filter-permission.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
  ) {}

  /** Lista permissoes com filtro por nome (ILIKE) e paginacao */
  async findAll(query: FilterPermissionDto): Promise<PaginatedResult<Permission>> {
    const qb = this.permissionRepo.createQueryBuilder('permission');
    if (query.name) {
      qb.andWhere('permission.name ILIKE :name', { name: `%${query.name}%` });
    }
    return paginate(qb, query, 'permission');
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepo.findOne({ where: { id } });
    if (!permission) throw new NotFoundException('Permissao nao encontrada');
    return permission;
  }

  /** Busca varias permissoes por IDs — usado pelo RolesService ao associar permissoes */
  async findByIds(ids: string[]): Promise<Permission[]> {
    return this.permissionRepo.findByIds(ids);
  }

  /** Cria permissao validando unicidade do nome (ConflictException se duplicado) */
  async create(dto: CreatePermissionDto): Promise<Permission> {
    const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Permissao com esse nome ja existe');
    const permission = this.permissionRepo.create(dto);
    return this.permissionRepo.save(permission);
  }

  /** Atualiza permissao — verifica unicidade do nome se estiver sendo alterado */
  async update(id: string, dto: UpdatePermissionDto): Promise<Permission> {
    const permission = await this.findOne(id);
    if (dto.name && dto.name !== permission.name) {
      const exists = await this.permissionRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new ConflictException('Permissao com esse nome ja existe');
    }
    Object.assign(permission, dto);
    return this.permissionRepo.save(permission);
  }

  /** Hard delete — remove a permissao definitivamente do banco */
  async remove(id: string): Promise<void> {
    const permission = await this.findOne(id);
    await this.permissionRepo.remove(permission);
  }
}