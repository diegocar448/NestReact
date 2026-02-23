/**
 * DTO de filtro de usuarios — herda paginacao do PaginationQueryDto
 * e adiciona filtros especificos: nome, email, role, status e periodo.
 * Exemplo: GET /users?name=joao&role=admin&isActive=true&page=1&limit=10
 */
import { IsOptional, IsString, IsDate } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterUserDto extends PaginationQueryDto {
  /** Busca parcial por nome (ILIKE %nome%) */
  @IsOptional()
  @IsString()
  name?: string;

  /** Busca parcial por email (ILIKE %email%) */
  @IsOptional()
  @IsString()
  email?: string;

  /** Filtro por nome da role (ex: "admin", "manager") */
  @IsOptional()
  @IsString()
  role?: string;

  /** @Transform converte string "true"/"false" da query para boolean */
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;

  /** Filtro por data de criacao — limite inferior */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtFrom?: Date;

  /** Filtro por data de criacao — limite superior */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtTo?: Date;
}