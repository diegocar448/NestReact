import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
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

  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    if (dto.roleIds?.length) {
      user.roles = await this.roleRepository.findByIds(dto.roleIds);
    }

    const saved = await this.usersRepository.save(user);
    delete (saved as any).password;
    return saved;
  }

  async findAll(filter: FilterUserDto): Promise<PaginatedResult<User>> {
    const qb = this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role');

    if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
    if (filter.role) qb.andWhere('role.name = :roleName', { roleName: filter.role });
    if (filter.isActive !== undefined) qb.andWhere('user.isActive = :isActive', { isActive: filter.isActive });
    if (filter.createdAtFrom) qb.andWhere('user.createdAt >= :from', { from: filter.createdAtFrom });
    if (filter.createdAtTo) qb.andWhere('user.createdAt <= :to', { to: filter.createdAtTo });

    return paginate(qb, filter, 'user');
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmailWithPermissions(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')           // Inclui password (normalmente excluido)
      .leftJoinAndSelect('user.roles', 'role')
      .leftJoinAndSelect('role.permissions', 'permission')
      .where('user.email = :email', { email })
      .getOne();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.roleIds !== undefined) {
      user.roles = dto.roleIds.length
        ? await this.roleRepository.findByIds(dto.roleIds)
        : [];
    }
    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.isActive = false;         // Soft delete — apenas desativa
    await this.usersRepository.save(user);
  }
}