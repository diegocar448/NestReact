import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Divider,
  FormGroup, FormControlLabel, Checkbox,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { rolesApi } from '../../api/roles.api';
import { permissionsApi } from '../../api/permissions.api';
import type { Permission } from '../../types/permission.types';

/**
 * RoleForm — formulario de criacao/edicao de roles (admin only).
 *
 * DESTAQUE: Checkboxes de permissions agrupados por modulo.
 *
 * As permissions seguem o padrao "modulo.acao" (ex: "users.create").
 * O formulario agrupa automaticamente por modulo e oferece um checkbox
 * "Selecionar todos" por grupo.
 *
 * Exemplo visual:
 *   [ ] users (selecionar todos)
 *       [x] users.create
 *       [x] users.view
 *       [ ] users.edit
 *       [ ] users.delete
 *
 *   [ ] categories (selecionar todos)
 *       [x] categories.create
 *       ...
 */
export default function RoleForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Carrega todas as permissions disponiveis */
  useEffect(() => {
    permissionsApi.getAll({ limit: 100 }).then((res) => setAllPermissions(res.data));
  }, []);

  /** Se editando, carrega dados do role */
  useEffect(() => {
    if (id) {
      rolesApi.getById(id).then((role) => {
        setName(role.name);
        setDescription(role.description || '');
        setSelectedPermIds(role.permissions.map((p: any) => p.id));
      });
    }
  }, [id]);

  /**
   * Agrupa permissions por modulo.
   * "users.create" -> modulo = "users"
   * Resultado: { users: [perm1, perm2], categories: [perm3, perm4], ... }
   */
  const grouped = allPermissions.reduce<Record<string, Permission[]>>((acc, perm) => {
    const module = perm.name.split('.')[0];   // Ex: "users" de "users.create"
    if (!acc[module]) acc[module] = [];
    acc[module].push(perm);
    return acc;
  }, {});

  /** Toggle individual de permission */
  const togglePerm = (permId: string) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  /** Toggle "selecionar todos" de um modulo */
  const toggleModule = (modulePerms: Permission[]) => {
    const moduleIds = modulePerms.map((p) => p.id);
    const allSelected = moduleIds.every((id) => selectedPermIds.includes(id));

    if (allSelected) {
      // Desmarca todos do modulo
      setSelectedPermIds((prev) => prev.filter((id) => !moduleIds.includes(id)));
    } else {
      // Marca todos do modulo
      setSelectedPermIds((prev) => [...new Set([...prev, ...moduleIds])]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = { name, description, permissionIds: selectedPermIds };
      if (isEdit) {
        await rolesApi.update(id!, payload);
      } else {
        await rolesApi.create(payload);
      }
      navigate('/roles');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={700}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Role' : 'Nova Role'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Descricao" fullWidth margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)} />

          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" gutterBottom>Permissions</Typography>

          {/* Permissions agrupadas por modulo */}
          {Object.entries(grouped).map(([moduleName, perms]) => {
            const moduleIds = perms.map((p) => p.id);
            const allChecked = moduleIds.every((id) => selectedPermIds.includes(id));
            const someChecked = moduleIds.some((id) => selectedPermIds.includes(id));

            return (
              <Box key={moduleName} sx={{ mb: 2 }}>
                {/* Checkbox "selecionar todos" do modulo */}
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={allChecked}
                      indeterminate={someChecked && !allChecked}  // Estado intermediario
                      onChange={() => toggleModule(perms)}
                    />
                  }
                  label={<Typography fontWeight="bold">{moduleName}</Typography>}
                />
                {/* Checkboxes individuais das permissions */}
                <FormGroup sx={{ pl: 4 }}>
                  {perms.map((perm) => (
                    <FormControlLabel
                      key={perm.id}
                      control={
                        <Checkbox
                          checked={selectedPermIds.includes(perm.id)}
                          onChange={() => togglePerm(perm.id)}
                        />
                      }
                      label={`${perm.name} ${perm.description ? `— ${perm.description}` : ''}`}
                    />
                  ))}
                </FormGroup>
              </Box>
            );
          })}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/roles')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
