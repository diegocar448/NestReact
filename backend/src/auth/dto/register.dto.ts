/**
 * DTO de Registro — Valida os dados para criacao de conta (nome, email, senha).
 * A senha sera criptografada com bcrypt no UsersService.create().
 */
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  /** Nome completo do usuario */
  @IsNotEmpty()
  @IsString()
  name: string;

  /** Email — sera o identificador unico para login */
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /** Senha — minimo 6 caracteres. Sera criptografada com bcrypt antes de salvar */
  @IsString()
  @MinLength(6)
  password: string;
}