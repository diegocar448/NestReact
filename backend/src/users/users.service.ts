/**
 * =============================================================================
 * SERVICE DE USUARIOS (users.service.ts)
 * =============================================================================
 *
 * Logica de negocios para gestao de usuarios (CRUD + busca por email).
 *
 * DESTAQUES:
 *   - bcrypt.hash(password, 12) — Criptografa a senha com 12 salt rounds
 *   - select: false na entidade → addSelect('user.password') no QueryBuilder
 *   - Soft delete: remove() apenas desativa o usuario (isActive = false)
 *   - findByEmailWithPermissions: carrega User → Roles → Permissions (3 niveis)
 * =============================================================================
 */
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { FilterUserDto } from './dto/filter-user.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';
import { Role } from '../roles/entities/role.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  /** Cria usuario com senha criptografada e roles opcionais */
  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    // bcrypt.hash(senha, 12) — 12 salt rounds (2^12 = 4096 iteracoes)
    // Quanto mais rounds, mais seguro porem mais lento (12 e um bom equilibrio)
    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    // Se roleIds foram fornecidos, busca as entidades Role e associa ao usuario
    if (dto.roleIds?.length) {
      user.roles = await this.roleRepository.findByIds(dto.roleIds);
    }

    const saved = await this.usersRepository.save(user);
    delete (saved as any).password; // Remove senha do response por seguranca
    return saved;
  }

  /** Lista usuarios com filtros e paginacao. LEFT JOIN carrega as roles */
  async findAll(filter: FilterUserDto): Promise<PaginatedResult<User>> {
    const qb = this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role'); // JOIN para incluir as roles na resposta

    // Filtros condicionais — so aplicados quando o parametro foi informado
    if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
    if (filter.role) qb.andWhere('role.name = :roleName', { roleName: filter.role });
    if (filter.isActive !== undefined) qb.andWhere('user.isActive = :isActive', { isActive: filter.isActive });
    if (filter.createdAtFrom) qb.andWhere('user.createdAt >= :from', { from: filter.createdAtFrom });
    if (filter.createdAtTo) qb.andWhere('user.createdAt <= :to', { to: filter.createdAtTo });

    return paginate(qb, filter, 'user');
  }

  /** Busca usuario por ID com roles e permissoes (2 niveis de relacao) */
  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'], // Carrega roles e suas permissoes
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  /**
   * Busca usuario por email incluindo a SENHA (para autenticacao).
   * addSelect('user.password') e necessario porque o campo tem select: false na entidade.
   * Tambem carrega roles → permissoes para popular o token JWT.
   */
  async findByEmailWithPermissions(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')           // Inclui password (normalmente excluido)
      .leftJoinAndSelect('user.roles', 'role')
      .leftJoinAndSelect('role.permissions', 'permission')
      .where('user.email = :email', { email })
      .getOne();
  }

  /** Atualiza nome, status e/ou roles do usuario */
  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.roleIds !== undefined) {
      // Substitui TODAS as roles — array vazio remove todas
      user.roles = dto.roleIds.length
        ? await this.roleRepository.findByIds(dto.roleIds)
        : [];
    }
    return this.usersRepository.save(user);
  }

  /** Soft delete — nao remove do banco, apenas desativa o usuario */
  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.isActive = false;
    await this.usersRepository.save(user);
  }
}