/**
 * Interface genérica para respostas paginadas da API.
 * O tipo genérico <T> permite reutilizar esta interface para qualquer entidade
 * (User, Product, Category, etc.), mantendo tipagem forte em todo o frontend.
 *
 * Exemplo de uso: PaginatedResponse<Product> → retorna lista de produtos paginada.
 */
export interface PaginatedResponse<T> {
  /** Array com os registros da página atual */
  data: T[];
  /** Quantidade total de registros no banco (todas as páginas) */
  total: number;
  /** Número da página atual (começa em 1) */
  page: number;
  /** Quantidade de registros por página */
  limit: number;
  /** Total de páginas disponíveis (Math.ceil(total / limit)) */
  totalPages: number;
}
