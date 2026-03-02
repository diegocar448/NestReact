import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { categoriesApi } from '../../api/category.api';
import type { Category, CategoryFilter } from '../../types/category.types';

/**
 * CategoriesList — pagina de listagem de categorias com DataGrid server-side.
 *
 * FUNCIONALIDADES:
 * 1. Paginacao server-side (backend retorna apenas os registros da pagina atual)
 * 2. Ordenacao server-side (clicar na coluna envia sortBy + sortOrder a API)
 * 3. Filtros por nome e status (enviados como query params)
 * 4. Botao "Nova Categoria" que navega para o formulario de criacao
 * 5. Botoes de acao por linha: Editar (navega para form) e Excluir (dialog de confirmacao)
 *
 * O hook useServerDataGrid gerencia TODA a logica de comunicacao com a API.
 * O componente so precisa definir as colunas e os filtros.
 */
export default function CategoriesList() {
  const navigate = useNavigate();
  /** Id do item sendo excluido (usado para controlar o dialog de confirmacao) */
  const [deleteId, setDeleteId] = useState<string | null>(null);

  /**
   * Hook que gerencia paginacao, ordenacao e filtros.
   * Retorna: rows, rowCount, loading, paginationModel, sortModel, filters, etc.
   */
  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<CategoryFilter>({
    fetchFn: categoriesApi.getAll,   // Funcao da API que busca categorias paginadas
    initialFilters: { name: '', isActive: '' },
  });

  /**
   * Definicao das colunas do DataGrid.
   * - field: nome da propriedade no objeto retornado pela API
   * - headerName: titulo exibido no cabecalho da coluna
   * - flex: proporcao do espaco ocupado (similar a flexGrow no CSS)
   * - sortable: permite clicar no cabecalho para ordenar
   * - renderCell: funcao para renderizar conteudo customizado na celula
   */
  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    { field: 'description', headerName: 'Descricao', flex: 2 },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => value ? 'Ativo' : 'Inativo',
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 180,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/categories/${row.id}/edit`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  /** Executa a exclusao chamando DELETE /api/categories/:id */
  const handleDelete = async () => {
    if (!deleteId) return;
    await categoriesApi.delete(deleteId);
    setDeleteId(null);   // Fecha o dialog
    refetch();           // Recarrega a lista apos exclusao
  };

  return (
    <Box>
      {/* Cabecalho: titulo + botao de criar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Categorias</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/categories/new')}>
          Nova Categoria
        </Button>
      </Box>

      {/* Area de filtros */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          label="Nome" size="small"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
        />
        <TextField
          label="Status" size="small" select
          SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
        >
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters} title="Limpar filtros">
          <FilterAltOff />
        </IconButton>
      </Stack>

      {/* DataGrid com paginacao e ordenacao server-side */}
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        loading={loading}
        pageSizeOptions={[5, 10, 25]}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        paginationMode="server"        // IMPORTANTE: diz ao DataGrid que paginacao eh server-side
        sortingMode="server"           // IMPORTANTE: diz ao DataGrid que ordenacao eh server-side
        disableRowSelectionOnClick
      />

      {/* Dialog de confirmacao de exclusao */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esta categoria?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
