/** DTO de criacao de categoria — nome obrigatorio, descricao e status opcionais */
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';


export class CreateCategoryDto {
  @IsNotEmpty()
  @IsString()  
  name: string;

  @IsOptional()
  @IsString()  
  description?: string;

  @IsOptional()
  @IsBoolean()  
  isActive?: boolean;
}