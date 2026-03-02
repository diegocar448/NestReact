import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { usersApi } from '../../api/users.api';
import type { UserFilter } from '../../types/user.types';

/**
 * UsersList — listagem de usuarios (admin only).
 *
 * DIFERENCIAIS em relacao as listas CRUD:
 * 1. Coluna "Roles" que renderiza chips coloridos (ex: [admin] [manager])
 * 2. Coluna "Status" com cores (verde = ativo, vermelho = inativo)
 * 3. Filtros avancados: nome, email, role, status, data de criacao
 * 4. Soft delete: ao excluir, marca isActive=false (nao remove do banco)
 */
export default function UsersList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<UserFilter>({
    fetchFn: usersApi.getAll,
    initialFilters: { name: '', email: '', role: '', isActive: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    {
      field: 'roles', headerName: 'Roles', flex: 1, sortable: false,
      /** Renderiza cada role como um Chip colorido (tag visual) */
      renderCell: ({ value }) => (
        <Stack direction="row" spacing={0.5}>
          {value?.map((role: any) => (
            <Chip key={role.id} label={role.name} size="small" color="primary" variant="outlined" />
          ))}
        </Stack>
      ),
    },
    {
      field: 'isActive', headerName: 'Status', width: 100,
      renderCell: ({ value }) => (
        <Chip
          label={value ? 'Ativo' : 'Inativo'}
          color={value ? 'success' : 'error'}
          size="small"
        />
      ),
    },
    {
      field: 'createdAt', headerName: 'Criado em', width: 150,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      field: 'actions', headerName: 'Acoes', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/users/${row.id}/edit`)}>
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
    await usersApi.delete(deleteId);   // Soft delete — marca isActive=false
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Usuarios</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/users/new')}>
          Novo Usuario
        </Button>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }} flexWrap="wrap">
        <TextField label="Nome" size="small" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <TextField label="Email" size="small" value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <TextField label="Status" size="small" select SelectProps={{ native: true }}
          value={filters.isActive}
          onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}>
          <option value="">Todos</option>
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </TextField>
        <IconButton onClick={resetFilters}><FilterAltOff /></IconButton>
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
        <DialogContent>O usuario sera desativado (soft delete).</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Desativar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
