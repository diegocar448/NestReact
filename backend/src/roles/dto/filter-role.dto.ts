/** DTO de filtro de roles — herda paginacao e adiciona busca por nome (ILIKE) */
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterRoleDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;
}