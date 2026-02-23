/**
 * Service de Produtos — CRUD com filtros avancados (nome, categoria, preco, status, periodo).
 * LEFT JOIN com category para incluir os dados da categoria na listagem.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { FilterProductDto } from './dto/filter-product.dto.js';
import { paginate } from '../common/helpers/pagination.helper.js';
import { PaginatedResult } from '../common/interfaces/paginated-result.interface.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const product = this.productsRepository.create(dto);
    return this.productsRepository.save(product);
  }

  async findAll(filter: FilterProductDto): Promise<PaginatedResult<Product>> {
    const qb = this.productsRepository.createQueryBuilder('product');
    qb.leftJoinAndSelect('product.category', 'category');

    if (filter.name) {
      qb.andWhere('product.name ILIKE :name', { name: `%${filter.name}%` });
    }
    if (filter.categoryId) {
      qb.andWhere('product.categoryId = :categoryId', {
        categoryId: filter.categoryId,
      });
    }
    if (filter.isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', {
        isActive: filter.isActive,
      });
    }
    if (filter.priceMin !== undefined) {
      qb.andWhere('product.price >= :priceMin', { priceMin: filter.priceMin });
    }
    if (filter.priceMax !== undefined) {
      qb.andWhere('product.price <= :priceMax', { priceMax: filter.priceMax });
    }
    if (filter.createdAtFrom) {
      qb.andWhere('product.createdAt >= :from', { from: filter.createdAtFrom });
    }
    if (filter.createdAtTo) {
      qb.andWhere('product.createdAt <= :to', { to: filter.createdAtTo });
    }

    return paginate(qb, filter, 'product');
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, dto);
    return this.productsRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);
  }
}
