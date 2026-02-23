/**
 * DTO de criacao de role — nome obrigatorio, descricao e permissoes opcionais.
 * permissionIds: array de UUIDs de permissoes para associar via tabela pivot.
 */
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateRoleDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  /** UUIDs das permissoes a associar. O service busca as entidades e popula a tabela pivot */
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds?: string[];
}