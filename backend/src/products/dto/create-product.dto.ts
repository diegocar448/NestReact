/**
 * DTO de criacao de produto — nome, preco e categoryId obrigatorios.
 * @IsNumber({ maxDecimalPlaces: 2 }) permite no maximo 2 casas decimais.
 * @Min(0) impede precos negativos.
 */
import {
    IsBoolean,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    price: number;

    @IsNotEmpty()
    @IsUUID()
    categoryId: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
