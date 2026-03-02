import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { operationsApi } from '../../api/operation.api';

/**
 * OperationsForm — formulario de criacao/edicao de operacoes.
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * 1. Nao tem campo "description" (operacoes sao mais simples)
 * 2. Usa "status" ao inves de "isActive"
 * 3. Apenas 2 campos: name (texto) e status (switch boolean)
 */
export default function OperationsForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [status, setStatus] = useState(true);   // "status" ao inves de "isActive"
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      operationsApi.getById(id).then((operation) => {
        setName(operation.name);
        setStatus(operation.status);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await operationsApi.update(id!, { name, status });
      } else {
        await operationsApi.create({ name, status });
      }
      navigate('/operations');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Operacao' : 'Nova Operacao'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          {/** Switch de status (nao isActive) */}
          <FormControlLabel
            control={<Switch checked={status} onChange={(e) => setStatus(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/operations')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
