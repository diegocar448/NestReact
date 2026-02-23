/**
 * =============================================================================
 * HELPER DE PAGINACAO (pagination.helper.ts)
 * =============================================================================
 *
 * Funcao reutilizavel que aplica paginacao, ordenacao e contagem total
 * a qualquer QueryBuilder do TypeORM. Evita duplicar a logica de paginacao
 * em cada service do sistema.
 *
 * COMO FUNCIONA:
 *   1. Recebe um QueryBuilder ja com os filtros WHERE aplicados
 *   2. Aplica ORDER BY, SKIP (offset) e TAKE (limit)
 *   3. Executa a query E conta o total em uma unica operacao (getManyAndCount)
 *   4. Retorna os dados + metadados de paginacao (PaginatedResult)
 * =============================================================================
 */

// ObjectLiteral — Tipo base do TypeORM para entidades (objeto com propriedades)
// SelectQueryBuilder — Construtor de queries SQL do TypeORM
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination-query.dto.js';
import { PaginatedResult } from '../interfaces/paginated-result.interface.js';

/**
 * Funcao generica de paginacao.
 * @param qb     — QueryBuilder com filtros ja aplicados (WHERE, JOIN, etc.)
 * @param query  — Parametros de paginacao vindos da query string
 * @param alias  — Alias da entidade no QueryBuilder (ex: 'user', 'product')
 * @returns Resultado paginado com dados e metadados
 */
export async function paginate<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  query: PaginationQueryDto,
  alias: string,
): Promise<PaginatedResult<T>> {
  // Valores padrao caso nao tenham sido informados na query string
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const sortBy = query.sortBy ?? 'createdAt';
  const sortOrder = query.sortOrder ?? 'DESC';

  // ORDER BY — Ordena os resultados pelo campo e direcao especificados
  qb.orderBy(`${alias}.${sortBy}`, sortOrder);

  // SKIP — Pula os registros das paginas anteriores (offset = (pagina - 1) * limite)
  qb.skip((page - 1) * limit);

  // TAKE — Limita a quantidade de registros retornados (equivale ao LIMIT do SQL)
  qb.take(limit);

  // getManyAndCount() executa DUAS queries em uma: SELECT (dados) e COUNT (total).
  // Retorna [arrayDeDados, totalDeRegistros]
  const [data, total] = await qb.getManyAndCount();

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit), // Calcula o total de paginas
  };
}