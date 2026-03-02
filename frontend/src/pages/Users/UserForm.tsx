import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
  FormGroup, FormControlLabel, Checkbox, Switch, Divider,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../../api/users.api';
import { rolesApi } from '../../api/roles.api';
import type { RoleItem } from '../../types/role.types';

/**
 * UserForm — formulario de criacao/edicao de usuarios (admin only).
 *
 * DIFERENCIAIS em relacao ao CategoryForm:
 * 1. Campo de senha (apenas na criacao — nao pode editar senha)
 * 2. Switch de isActive (ativar/desativar usuario)
 * 3. Checkboxes para selecionar ROLES (carregados dinamicamente da API)
 *
 * ASSOCIACAO DE ROLES:
 * - Carrega todas as roles via GET /api/roles
 * - Renderiza como checkboxes
 * - Envia roleIds[] no create/update
 * - O backend associa via tabela pivot user_roles (ManyToMany)
 */
export default function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Carrega todas as roles disponiveis ao montar o componente */
  useEffect(() => {
    rolesApi.getAll({ limit: 100 }).then((res) => setAvailableRoles(res.data));
  }, []);

  /** Se editando, carrega os dados do usuario */
  useEffect(() => {
    if (id) {
      usersApi.getById(id).then((user) => {
        setName(user.name);
        setEmail(user.email);
        setIsActive(user.isActive);
        setSelectedRoleIds(user.roles.map((r: any) => r.id));  // IDs dos roles atuais
      });
    }
  }, [id]);

  /** Toggle de checkbox de role */
  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)    // Remove se ja estava selecionado
        : [...prev, roleId]                      // Adiciona se nao estava
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // EDICAO: envia apenas name, isActive e roleIds (nao pode mudar email/senha)
        await usersApi.update(id!, { name, isActive, roleIds: selectedRoleIds });
      } else {
        // CRIACAO: envia todos os campos incluindo email e senha
        await usersApi.create({ name, email, password, roleIds: selectedRoleIds });
      }
      navigate('/users');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Usuario' : 'Novo Usuario'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          {/* Email e senha so aparecem na criacao */}
          {!isEdit && (
            <>
              <TextField label="Email" type="email" fullWidth required margin="normal"
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Senha" type="password" fullWidth required margin="normal"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </>
          )}

          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1, display: 'block' }}
          />

          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" gutterBottom>Roles</Typography>

          {/* Checkboxes para selecionar roles */}
          <FormGroup>
            {availableRoles.map((role) => (
              <FormControlLabel
                key={role.id}
                control={
                  <Checkbox
                    checked={selectedRoleIds.includes(role.id)}
                    onChange={() => toggleRole(role.id)}
                  />
                }
                label={`${role.name} ${role.description ? `— ${role.description}` : ''}`}
              />
            ))}
          </FormGroup>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/users')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
