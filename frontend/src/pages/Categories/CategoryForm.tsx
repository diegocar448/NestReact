import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { categoriesApi } from '../../api/category.api';

/**
 * CategoryForm — formulario de criacao E edicao de categorias.
 *
 * COMO SABER SE EH CRIACAO OU EDICAO?
 * - Se a URL tem :id (ex: /categories/abc-123/edit) -> EDICAO
 * - Se nao tem id (ex: /categories/new) -> CRIACAO
 *
 * O hook useParams() do React Router extrai parametros da URL.
 *
 * FLUXO DE EDICAO:
 * 1. Componente monta -> useEffect detecta id na URL
 * 2. Chama GET /api/categories/:id para buscar dados existentes
 * 3. Preenche o formulario com os dados retornados
 * 4. Ao salvar, chama PATCH /api/categories/:id com os dados alterados
 *
 * FLUXO DE CRIACAO:
 * 1. Componente monta -> sem id na URL, formulario fica vazio
 * 2. Ao salvar, chama POST /api/categories com os dados preenchidos
 */
export default function CategoryForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();   // Extrai :id da URL (undefined se criacao)
  const isEdit = Boolean(id);                    // true = edicao, false = criacao

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Efeito de carregamento — se estamos editando, busca os dados existentes.
   * Roda quando o componente monta OU quando o id muda.
   */
  useEffect(() => {
    if (id) {
      categoriesApi.getById(id).then((category) => {
        setName(category.name);
        setDescription(category.description || '');
        setIsActive(category.isActive);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // EDICAO: PATCH /api/categories/:id
        await categoriesApi.update(id!, { name, description, isActive });
      } else {
        // CRIACAO: POST /api/categories
        await categoriesApi.create({ name, description, isActive });
      }
      navigate('/categories');   // Volta para lista apos salvar
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Categoria' : 'Nova Categoria'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Nome"
            fullWidth required
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Descricao"
            fullWidth multiline rows={3}
            margin="normal"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo"
            sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/categories')}>
              Cancelar
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
