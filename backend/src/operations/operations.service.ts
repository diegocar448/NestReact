/** Service de Operacoes — CRUD padrao com filtros por nome, status e periodo */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Operation } from './entities/operation.entity.js';
import { CreateOperationDto } from './dto/create-operation.dto.js';
import { UpdateOperationDto } from './dto/update-operation.dto.js';
import { FilterOperationDto } from './dto/filter-operation.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class OperationsService {
  constructor(
    @InjectRepository(Operation)
    private readonly operationsRepository: Repository<Operation>,
  ) {}

  async create(dto: CreateOperationDto): Promise<Operation> {
    const operation = this.operationsRepository.create(dto);
    return this.operationsRepository.save(operation);
  }

  async findAll(filter: FilterOperationDto): Promise<PaginatedResult<Operation>> {
    const qb = this.operationsRepository.createQueryBuilder('operation');

    if (filter.name) {
      qb.andWhere('operation.name ILIKE :name', { name: `%${filter.name}%` });
    }
    if (filter.status !== undefined) {
      qb.andWhere('operation.status = :status', { status: filter.status });
    }
    if (filter.createdAtFrom) {
      qb.andWhere('operation.createdAt >= :from', { from: filter.createdAtFrom });
    }
    if (filter.createdAtTo) {
      qb.andWhere('operation.createdAt <= :to', { to: filter.createdAtTo });
    }

    return paginate(qb, filter, 'operation');
  }

  async findOne(id: string): Promise<Operation> {
    const operation = await this.operationsRepository.findOne({ where: { id } });
    if (!operation) throw new NotFoundException('Operation not found');
    return operation;
  }

  async update(id: string, dto: UpdateOperationDto): Promise<Operation> {
    const operation = await this.findOne(id);
    Object.assign(operation, dto);
    return this.operationsRepository.save(operation);
  }

  async remove(id: string): Promise<void> {
    const operation = await this.findOne(id);
    await this.operationsRepository.remove(operation);
  }
}
