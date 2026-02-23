/**
 * Hook useServerDataGrid — Gerencia paginação, ordenação e filtros server-side
 * para o MUI DataGrid.
 *
 * Este hook encapsula toda a lógica de comunicação entre o DataGrid (frontend)
 * e a API paginada (backend), incluindo:
 * - Paginação server-side (MUI usa page base 0, backend usa base 1 → conversão automática)
 * - Ordenação server-side (sortBy + sortOrder enviados como query params)
 * - Filtros dinâmicos (genérico <TFilter> — aceita qualquer formato de filtro)
 * - Limpeza automática de filtros vazios antes de enviar à API
 * - Refetch automático quando paginação, ordenação ou filtros mudam
 *
 * Uso típico em uma página de listagem:
 *   const { rows, rowCount, loading, paginationModel, ... } = useServerDataGrid({
 *     fetchFn: productsApi.getAll,
 *     initialFilters: { name: '', categoryId: '' },
 *   });
 */
import { useState, useEffect, useCallback } from 'react';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import type { PaginatedResponse } from '../types/common.types';

/** Opções de configuração do hook */
interface UseServerDataGridOptions<TFilter> {
  /** Função da API que busca dados paginados (ex: productsApi.getAll) */
  fetchFn: (params: Record<string, any>) => Promise<PaginatedResponse<any>>;
  /** Estado inicial dos filtros (ex: { name: '', isActive: '' }) */
  initialFilters: TFilter;
  /** Quantidade de registros por página (padrão: 10) */
  defaultPageSize?: number;
}

export function useServerDataGrid<TFilter extends Record<string, any>>({
  fetchFn, initialFilters, defaultPageSize = 10,
}: UseServerDataGridOptions<TFilter>) {
  /** Dados da página atual retornados pela API */
  const [rows, setRows] = useState<any[]>([]);
  /** Total de registros no banco (usado pelo DataGrid para calcular número de páginas) */
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  /**
   * Modelo de paginação do MUI DataGrid.
   * page: índice base 0 (página 0 = primeira página)
   * pageSize: quantidade de registros por página
   */
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0, pageSize: defaultPageSize,
  });
  /** Modelo de ordenação — array mas usamos apenas o primeiro item (single sort) */
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  /** Filtros atuais — tipo genérico TFilter definido pelo consumidor */
  const [filters, setFilters] = useState<TFilter>(initialFilters);

  /**
   * Função principal de busca — chamada sempre que paginação, ordenação ou filtros mudam.
   * useCallback garante estabilidade referencial para evitar loops no useEffect.
   */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      /** Se nenhuma ordenação selecionada, ordena por createdAt DESC (mais recentes primeiro) */
      const sortBy = sortModel[0]?.field || 'createdAt';
      const sortOrder = (sortModel[0]?.sort?.toUpperCase() as 'ASC' | 'DESC') || 'DESC';

      /**
       * Remove filtros vazios antes de enviar à API.
       * Isso evita que o backend receba filtros como name="" que poderiam
       * causar buscas incorretas (WHERE name = '' não retorna resultados úteis).
       */
      const cleanFilters: Record<string, any> = {};
      for (const [key, value] of Object.entries(filters)) {
        if (value !== '' && value !== undefined && value !== null) {
          cleanFilters[key] = value;
        }
      }

      const result = await fetchFn({
        page: paginationModel.page + 1,  // MUI usa base 0, backend usa base 1
        limit: paginationModel.pageSize,
        sortBy, sortOrder,
        ...cleanFilters,
      });
      setRows(result.data);
      setRowCount(result.total);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, paginationModel, sortModel, filters]);

  /** Refetch automático — dispara sempre que fetchData muda (ou seja, quando deps mudam) */
  useEffect(() => { fetchData(); }, [fetchData]);

  return {
    /** Dados da página atual */
    rows, rowCount, loading,
    /** Controles de paginação (passados diretamente ao DataGrid) */
    paginationModel, setPaginationModel,
    /** Controles de ordenação (passados diretamente ao DataGrid) */
    sortModel, setSortModel,
    /** Controles de filtros (usados em formulários de filtro) */
    filters, setFilters,
    /** Reseta todos os filtros para o estado inicial */
    resetFilters: () => setFilters(initialFilters),
    /** Força uma nova busca manual (útil após criar/editar/deletar um registro) */
    refetch: fetchData,
  };
}
