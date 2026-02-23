/**
 * Tipos para o módulo de Operações.
 * Operações representam ações ou processos do sistema (ex: venda, compra, transferência).
 */

/** Dados de uma operação retornados pela API */
export interface Operation {
  id: string;
  name: string;
  /** Status da operação (true = ativa, false = inativa) */
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Filtros para listagem de operações (todos opcionais) */
export interface OperationFilter {
  name?: string;
  /** String "true"/"false" — convertido de query param */
  status?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

/** Payload para POST /api/operations */
export interface CreateOperationRequest {
  name: string;
  status?: boolean;
}

/** Payload para PATCH /api/operations/:id (partial update) */
export interface UpdateOperationRequest {
  name?: string;
  status?: boolean;
}
