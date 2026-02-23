/** DTO de filtro de produtos — nome, categoria, status, faixa de preco e periodo */
import {
    IsOptional,
    IsString,
    IsUUID,
    IsNumber,
    IsDate,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class FilterProductDto extends PaginationQueryDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @IsOptional()
    @Transform(({ value }) => value === 'true')
    isActive?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    priceMin?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    priceMax?: number;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    createdAtFrom?: Date;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    createdAtTo?: Date;
}
