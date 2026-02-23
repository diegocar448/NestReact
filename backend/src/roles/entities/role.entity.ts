/**
 * Entidade Role — Mapeia a tabela "roles" no banco.
 * Roles agrupam permissoes (ex: role "admin" tem todas as permissoes).
 * Relacao N:N com Permission via tabela pivot "role_permissions".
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
import { Permission } from '../../permissions/entities/permission.entity.js';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Nome unico da role (ex: "admin", "manager", "user") */
  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  /**
   * Relacao ManyToMany com Permission.
   * @JoinTable cria a tabela pivot "role_permissions" com colunas role_id e permission_id.
   * eager: false = permissoes NAO sao carregadas automaticamente (use relations ou join).
   */
  @ManyToMany(() => Permission, { eager: false })
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  })
  permissions: Permission[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}