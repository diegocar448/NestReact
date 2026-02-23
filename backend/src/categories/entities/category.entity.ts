/**
 * Entidade Category — Mapeia a tabela "categories".
 * Relacao 1:N com Product (uma categoria tem varios produtos).
 */
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  /** Relacao OneToMany: uma categoria pode ter varios produtos. Lado inverso (sem FK aqui) */
  @OneToMany(() => Product, (product) => product.category)
  products: Product[];
}