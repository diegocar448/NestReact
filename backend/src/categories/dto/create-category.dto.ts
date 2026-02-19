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