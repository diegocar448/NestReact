/**
 * DTO de criacao de usuario (admin).
 * Diferente do RegisterDto, permite atribuir roles na criacao.
 * @IsUUID('4', { each: true }) valida que CADA item do array e um UUID v4.
 */
import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  /** Senha — minimo 6 caracteres. Sera criptografada com bcrypt */
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  /** Array opcional de UUIDs de roles para associar ao usuario */
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })  // Valida cada item do array individualmente
  roleIds?: string[];
}