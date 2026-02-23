/** DTO de criacao de permissao — nome obrigatorio (max 100), descricao opcional (max 255) */
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePermissionDto {
  /** Nome da permissao (ex: "users.create"). Unico no banco */
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  /** Descricao opcional da permissao */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}