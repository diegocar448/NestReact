/**
 * =============================================================================
 * ENTIDADE USER (user.entity.ts)
 * =============================================================================
 *
 * Mapeia a tabela "users" no banco de dados.
 * Cada instancia desta classe = uma linha na tabela users.
 *
 * RELACIONAMENTOS:
 *   User N:N Role (ManyToMany) — Um usuario pode ter varias roles,
 *   e uma role pode pertencer a varios usuarios.
 *   A tabela pivot "user_roles" armazena essa relacao.
 * =============================================================================
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  /** Email unico — usado como identificador para login */
  @Column({ type: 'varchar', unique: true, length: 255 })
  email: string;

  /**
   * select: false — A senha NUNCA e retornada em queries normais (seguranca).
   * Para obter a senha, use .addSelect('user.password') no QueryBuilder.
   */
  @Column({ type: 'varchar', select: false })
  password: string;

  /** Soft delete: false = usuario desativado (nao e removido do banco) */
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  /**
   * Relacao ManyToMany com Role.
   * @JoinTable define a tabela pivot "user_roles" com as colunas de FK.
   * eager: false = roles NAO sao carregadas automaticamente (use relations ou join).
   */
  @ManyToMany(() => Role, { eager: false })
  @JoinTable({
    name: 'user_roles',              // Nome da tabela pivot no banco
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}