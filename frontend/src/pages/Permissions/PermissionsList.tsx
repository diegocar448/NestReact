import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { permissionsApi } from '../../api/permission.api';
import type { PermissionFilter } from '../../types/permission.types';

/**
 * PermissionsList — listagem de permissions (admin only).
 *
 * Esta eh a lista mais simples do projeto:
 * - Apenas 2 colunas de dados: name e description
 * - Apenas 1 filtro: name
 * - Sem colunas com renderCell complexo (sem chips, sem relacoes)
 *
 * Permissions sao o nivel mais granular do ACL e seguem a convencao
 * "modulo.acao" (ex: "users.create", "products.delete").
 */
export default function PermissionsList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<PermissionFilter>({
    fetchFn: permissionsApi.getAll,
    initialFilters: { name: '' },
  });

  const columns: GridColDef[] = [
    {
      /** Nome da permission no formato "modulo.acao" (ex: users.create) */
      field: 'name', headerName: 'Nome', flex: 1,
    },
    {
      /** Descricao legivel (ex: "Permite criar usuarios") */
      field: 'description', headerName: 'Descricao', flex: 2,
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 150,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/permissions/${row.id}/edit`)}>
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
    await permissionsApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Permissions</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/permissions/new')}>
          Nova Permission
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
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
        <DialogContent>
          Tem certeza que deseja excluir esta permission? Roles que usam esta permission
          perderao esse acesso.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
