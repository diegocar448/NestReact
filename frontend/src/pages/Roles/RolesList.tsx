import { useState } from 'react';
import {
  Box, Typography, Button, TextField, IconButton, Stack, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, FilterAltOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useServerDataGrid } from '../../hooks/useServerDataGrid';
import { rolesApi } from '../../api/roles.api';
import type { RoleFilter } from '../../types/role.types';

/**
 * RolesList — listagem de roles (admin only).
 *
 * DIFERENCIAIS em relacao as listas CRUD:
 * 1. Coluna "Permissions" que renderiza chips com o nome de cada permission
 *    - Mostra no maximo 5 chips para nao estourar a linha
 *    - Se tem mais de 5, exibe um chip "+N" indicando quantas faltam
 * 2. Coluna "Descricao" com o texto descritivo do role
 * 3. Filtro simples apenas por nome
 */
export default function RolesList() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    rows, rowCount, loading,
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filters, setFilters, resetFilters,
    refetch,
  } = useServerDataGrid<RoleFilter>({
    fetchFn: rolesApi.getAll,
    initialFilters: { name: '' },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', width: 150 },
    { field: 'description', headerName: 'Descricao', flex: 1 },
    {
      /**
       * Coluna de permissions — renderiza cada permission como um Chip.
       *
       * O backend retorna: { ..., permissions: [{ id, name, ... }, ...] }
       *
       * Para evitar que a celula fique muito larga quando o role tem muitas
       * permissions (ex: admin com 24), limitamos a exibicao a 5 chips.
       * Se houver mais, mostramos um chip extra "+N" com a quantidade restante.
       *
       * Exemplo visual para admin (24 permissions):
       *   [users.create] [users.view] [users.edit] [users.delete] [categories.create] [+19]
       */
      field: 'permissions', headerName: 'Permissions', flex: 2, sortable: false,
      renderCell: ({ value }) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ py: 0.5 }}>
          {value?.slice(0, 5).map((p: any) => (
            <Chip key={p.id} label={p.name} size="small" variant="outlined" />
          ))}
          {/* Chip "+N" — so aparece se tem mais de 5 permissions */}
          {value?.length > 5 && (
            <Chip label={`+${value.length - 5}`} size="small" color="primary" />
          )}
        </Stack>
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
          <IconButton size="small" onClick={() => navigate(`/roles/${row.id}/edit`)}>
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
    await rolesApi.delete(deleteId);
    setDeleteId(null);
    refetch();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Roles</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/roles/new')}>
          Nova Role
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
        getRowHeight={() => 'auto'}   // Permite que a linha cresça para exibir os chips
      />

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar exclusao</DialogTitle>
        <DialogContent>
          Tem certeza que deseja excluir esta role? Usuarios que possuem apenas esta role
          ficarao sem permissoes.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Excluir</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
