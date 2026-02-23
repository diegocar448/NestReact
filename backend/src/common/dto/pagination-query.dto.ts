/**
 * =============================================================================
 * DTO DE PAGINACAO BASE (pagination-query.dto.ts)
 * =============================================================================
 *
 * DTO reutilizavel que define os parametros de paginacao e ordenacao comuns
 * a todas as listagens do sistema. Os DTOs de filtro de cada modulo
 * (FilterUserDto, FilterProductDto, etc.) herdam desta classe.
 *
 * Parametros via query string: ?page=1&limit=10&sortBy=createdAt&sortOrder=DESC
 * =============================================================================
 */

// Decorators de validacao do class-validator
import { IsOptional, IsInt, Min, Max, IsString, IsIn } from 'class-validator';

// @Type(() => Number) — Converte o valor da query string (sempre string) para number.
// Sem isso, page="1" continuaria como string e falharia na validacao @IsInt().
import { Type } from 'class-transformer';

export class PaginationQueryDto {
  /** Pagina atual (minimo 1). Padrao: 1 */
  @IsOptional()
  @Type(() => Number)   // Converte string da query "1" para number 1
  @IsInt()              // Deve ser inteiro (sem decimais)
  @Min(1)               // Minimo: pagina 1
  page?: number = 1;

  /** Registros por pagina (1-100). Padrao: 10 */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)             // Maximo: 100 registros por pagina (protege contra abuso)
  limit?: number = 10;

  /** Campo usado para ordenacao. Padrao: 'createdAt' (mais recentes primeiro) */
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  /** Direcao da ordenacao: ASC (crescente) ou DESC (decrescente). Padrao: DESC */
  @IsOptional()
  @IsIn(['ASC', 'DESC'])  // Aceita APENAS 'ASC' ou 'DESC' (previne SQL injection)
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}