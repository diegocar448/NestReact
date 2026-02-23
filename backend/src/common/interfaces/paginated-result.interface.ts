/**
 * =============================================================================
 * INTERFACE DE RESULTADO PAGINADO (paginated-result.interface.ts)
 * =============================================================================
 *
 * Define a estrutura padrao de resposta para listagens paginadas.
 * Todas as rotas de listagem (GET /users, GET /products, etc.) retornam
 * este formato, facilitando a integracao com tabelas paginadas no frontend
 * (ex: MUI DataGrid).
 *
 * O tipo generico <T> permite reutilizar esta interface para qualquer entidade.
 * Exemplo: PaginatedResult<User>, PaginatedResult<Product>, etc.
 * =============================================================================
 */
export interface PaginatedResult<T> {
  data: T[];          // Array com os registros da pagina atual
  total: number;      // Total de registros no banco (para calcular paginacao)
  page: number;       // Pagina atual (começa em 1)
  limit: number;      // Quantidade de registros por pagina
  totalPages: number; // Total de paginas (Math.ceil(total / limit))
}