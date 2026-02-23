/** Service de Categorias — CRUD com validacao de unicidade do nome */
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { FilterCategoryDto } from './dto/filter-category.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import type { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}


  async create(dto: CreateCategoryDto): Promise<Category> {
    const exists = await this.categoriesRepository.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Categoria com esse nome ja existe');
    const category = this.categoriesRepository.create(dto);
    return this.categoriesRepository.save(category);
  }

  async findAll(query: FilterCategoryDto): Promise<PaginatedResult<Category>> {
    const qb = this.categoriesRepository.createQueryBuilder('category');
    if (query.name) {
      qb.andWhere('category.name ILIKE :name', { name: `%${query.name}%` });
    }
    if (query.isActive !== undefined) {
      qb.andWhere('category.isActive = :isActive', { isActive: query.isActive });
    }
    if (query.createdAtFrom) {
      qb.andWhere('category.createdAt >= :from', { from: query.createdAtFrom });
    }
    if (query.createdAtTo) {
      qb.andWhere('category.createdAt >= :to', { to: query.createdAtTo });
    }

    return paginate(qb, query, 'category');
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Categoria nao encontrada');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    Object.assign(category, dto);
    return this.categoriesRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    await this.categoriesRepository.remove(category);
  }

  async findByIds(ids: string[]): Promise<Category[]> {
    return this.categoriesRepository.findByIds(ids);
  }
  
}