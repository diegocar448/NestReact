/**
 * DTO de Login — Valida os dados de autenticacao (email + senha).
 * O ValidationPipe rejeita automaticamente requisicoes com dados invalidos (HTTP 400).
 */
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  /** Email do usuario. @IsEmail valida o formato (ex: usuario@dominio.com) */
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /** Senha em texto puro — sera comparada com o hash bcrypt no AuthService */
  @IsString()
  @IsNotEmpty()
  password: string;
}
