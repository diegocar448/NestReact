/**
 * DTO de atualizacao de usuario. Todos os campos sao opcionais (PATCH).
 * Permite alterar nome, status (ativo/inativo) e roles do usuario.
 * NAO permite alterar email ou senha por esta rota.
 */
import { IsArray, IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  /** Ativar/desativar usuario (soft delete) */
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  /** Array de UUIDs de roles. Substitui TODAS as roles do usuario */
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];
}