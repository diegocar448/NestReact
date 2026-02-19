import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateOperationDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsBoolean()
  status?: boolean;
}
