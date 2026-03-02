import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { productsApi } from '../../api/product.api';
import type { ProductFilter } from '../../types/product.types';

/**
 * ProductsList — listagem de produtos com DataGrid server-side.
 *
 * DIFERENCAS em relacao ao CategoriesList:
 * 1. Mais filtros: categoryId, priceMin, priceMax (alem de name e isActive)
 * 2. Colunas especificas: price (formatado R$), category (nome via relacao)
 * 3. A coluna "category" acessa row.category?.name porque o backend
 *    retorna o objeto Category populado via JOIN (eager relation)
 */
export default function ProductsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<ProductFilter>({
    fetchFn: productsApi.getAll,
    /**
     * Filtros iniciais — todos vazios.
     * Diferente de Categories, Products tem filtros extras:
     * - categoryId: filtra por categoria (UUID)
     * - priceMin/priceMax: faixa de preco
     */
    initialFilters: { name: '', categoryId: '', isActive: '', priceMin: '', priceMax: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    {
      /** Coluna de preco — formata como moeda brasileira (R$ 0,00) */
      field: 'price', headerName: 'Preco', width: 120,
      renderCell: ({ value }) => `R$ ${Number(value).toFixed(2)}`,
    },
    {
      /**
       * Coluna de categoria — acessa o objeto populado.
       * O backend retorna: { ..., category: { id, name, ... } }
       * Aqui acessamos row.category?.name para exibir o nome.
       * O ?. protege contra null (caso a categoria tenha sido removida).
       */
      field: 'category', headerName: 'Categoria', flex: 1,
      renderCell: ({ row }) => row.category?.name || '-',
    },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => value ? 'Ativo' : 'Inativo',
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/products/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteId) return;
    await productsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Produtos</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/products/new')}>
          Novo Produto
        </Button>
      </Box>

      {/* Filtros — mais campos que Categories */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      <DataGrid
        rows={rows} columns={columns} rowCount={rowCount} loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
        sortModel={sortModel} onSortModelChange={setSortModel}
        paginationMode="server" sortingMode="server"
        disableRowSelectionOnClick
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esse produto?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
