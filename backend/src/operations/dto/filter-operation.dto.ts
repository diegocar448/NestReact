/** DTO de filtro de operacoes — nome, status e periodo */
import { IsOptional, IsString, IsDate } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterOperationDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  status?: boolean;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtFrom?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAtTo?: Date;
}
