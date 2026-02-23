/**
 * Entidade Permission — Mapeia a tabela "permissions" no banco.
 * Permissoes sao as unidades mais granulares do sistema ACL.
 * Convencao de nome: "modulo.acao" (ex: "users.create", "products.delete").
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Nome unico da permissao (ex: "users.create", "products.read") */
  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  /** Descricao opcional explicando o que a permissao permite */
  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}