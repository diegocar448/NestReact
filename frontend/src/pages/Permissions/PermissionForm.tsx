import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { permissionsApi } from '../../api/permission.api';

/**
 * PermissionForm — formulario de criacao/edicao de permissions (admin only).
 *
 * Este eh o formulario mais simples do projeto — apenas 2 campos:
 * 1. name  — Nome tecnico no formato "modulo.acao" (ex: "users.create")
 * 2. description — Descricao legivel para humanos (ex: "Permite criar usuarios")
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * - Nao tem Switch isActive (permissions nao podem ser desativadas)
 * - Tem helperText nos campos para guiar o usuario na convencao de nomes
 * - Apenas 2 campos (CategoryForm tem 3: name, description, isActive)
 *
 * CONVENCAO DE NOMES:
 * As permissions seguem o padrao "modulo.acao", onde:
 * - modulo: nome do modulo no plural (users, categories, products, operations, roles, permissions)
 * - acao: create, view, edit, delete
 * Exemplos: "users.create", "products.delete", "categories.view"
 */
export default function PermissionForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Se editando, carrega os dados da permission existente */
  useEffect(() => {
    if (id) {
      permissionsApi.getById(id).then((permission) => {
        setName(permission.name);
        setDescription(permission.description || '');
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await permissionsApi.update(id!, { name, description });
      } else {
        await permissionsApi.create({ name, description });
      }
      navigate('/permissions');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Permission' : 'Nova Permission'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          {/**
           * Campo nome — com placeholder e helperText para guiar o usuario.
           * helperText aparece abaixo do campo como texto de ajuda.
           * placeholder aparece dentro do campo quando vazio (texto cinza).
           */}
          <TextField label="Nome" fullWidth required margin="normal"
            placeholder="modulo.acao (ex: categories.create)"
            value={name} onChange={(e) => setName(e.target.value)}
            helperText="Convencao: modulo.acao — ex: users.create, products.delete"
          />

          <TextField label="Descricao" fullWidth margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)}
            helperText="Descricao legivel — ex: Permite criar categorias"
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/permissions')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
