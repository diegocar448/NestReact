import { useState, useEffect, useCallback } from 'react';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import type { PaginatedResponse } from '../types/common.types';

interface UseServerDataGridOptions<TFilter> {
  fetchFn: (params: Record<string, any>) => Promise<PaginatedResponse<any>>;
  initialFilters: TFilter;
  defaultPageSize?: number;
}

export function useServerDataGrid<TFilter extends Record<string, any>>({
  fetchFn, initialFilters, defaultPageSize = 10,
}: UseServerDataGridOptions<TFilter>) {
  const [rows, setRows] = useState<any[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0, pageSize: defaultPageSize,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filters, setFilters] = useState<TFilter>(initialFilters);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sortBy = sortModel[0]?.field || 'createdAt';
      const sortOrder = (sortModel[0]?.sort?.toUpperCase() as 'ASC' | 'DESC') || 'DESC';

      // Remove filtros vazios antes de enviar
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

  useEffect(() => { fetchData(); }, [fetchData]);

  return {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters,
    resetFilters: () => setFilters(initialFilters),
    refetch: fetchData,
  };
}
