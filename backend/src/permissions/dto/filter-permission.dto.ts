/** DTO de filtro — herda paginacao e adiciona busca por nome (ILIKE) */
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterPermissionDto extends PaginationQueryDto {
  /** Filtro parcial por nome (case-insensitive) */
  @IsOptional()
  @IsString()
  name?: string;
}