import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterPermissionDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;
}