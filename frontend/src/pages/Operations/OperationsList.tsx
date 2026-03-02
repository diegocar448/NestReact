import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { operationsApi } from '../../api/operation.api';
import type { OperationFilter } from '../../types/operation.types';

/**
 * OperationsList — listagem de operacoes com DataGrid server-side.
 *
 * DIFERENCAS em relacao ao CategoriesList:
 * 1. Usa campo "status" (boolean) ao inves de "isActive"
 * 2. Nao tem coluna "description" (operacoes nao tem descricao)
 * 3. Filtro por "status" ao inves de "isActive"
 */
export default function OperationsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<OperationFilter>({
    fetchFn: operationsApi.getAll,
    initialFilters: { name: '', status: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    {
      /** "status" ao inves de "isActive" — especifico de Operations */
      field: 'status', headerName: 'Status', width: 100,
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
          <IconButton size="small" onClick={() => navigate(`/operations/${row.id}/edit`)}>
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
    await operationsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Operacoes</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/operations/new')}>
          Nova Operacao
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        {/** Filtro por "status" (nao "isActive") */}
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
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
        <DialogContent>Tem certeza que deseja excluir essa operacao?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
