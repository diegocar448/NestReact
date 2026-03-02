import { useState, useEffect } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Switch, FormControlLabel, Alert, MenuItem,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi } from '../../api/product.api';
import { categoriesApi } from '../../api/category.api';
import type { Category } from '../../types/category.types';

/**
 * ProductForm — formulario de criacao/edicao de produtos.
 *
 * DIFERENCAS em relacao ao CategoryForm:
 * 1. Campo "Preco" — input numerico com step 0.01 (decimal) e min 0
 * 2. Select "Categoria" — carregado dinamicamente da API (GET /api/categories)
 *    O usuario seleciona uma categoria pelo nome e o form envia o categoryId (UUID)
 * 3. Campo "Descricao" — opcional, como em Categories
 * 4. Switch "Ativo" — igual ao de Categories
 *
 * FLUXO DO SELECT DE CATEGORIA:
 * 1. useEffect carrega todas as categorias ao montar (limit: 100)
 * 2. Renderiza como <MenuItem> dentro de um TextField select
 * 3. O value de cada MenuItem eh o category.id (UUID)
 * 4. Ao salvar, envia categoryId no payload
 */
export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');              // String para facilitar input
  const [categoryId, setCategoryId] = useState('');    // UUID da categoria selecionada
  const [isActive, setIsActive] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);  // Opcoes do select
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Carrega todas as categorias para popular o select.
   * limit: 100 garante que todas aparecem (ajuste se tiver mais que 100).
   */
  useEffect(() => {
    categoriesApi.getAll({ limit: 100 }).then((res) => setCategories(res.data));
  }, []);

  /** Se editando, carrega os dados do produto existente */
  useEffect(() => {
    if (id) {
      productsApi.getById(id).then((product) => {
        setName(product.name);
        setDescription(product.description || '');
        setPrice(String(product.price));     // Converte number para string para o input
        setCategoryId(product.categoryId);
        setIsActive(product.isActive);
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        description,
        price: Number(price),    // Converte string de volta para number antes de enviar
        categoryId,
        isActive,
      };

      if (isEdit) {
        await productsApi.update(id!, payload);
      } else {
        await productsApi.create(payload);
      }
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={600}>
      <Typography variant="h5" gutterBottom>
        {isEdit ? 'Editar Produto' : 'Novo Produto'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <TextField label="Nome" fullWidth required margin="normal"
            value={name} onChange={(e) => setName(e.target.value)} />

          <TextField label="Descricao" fullWidth multiline rows={3} margin="normal"
            value={description} onChange={(e) => setDescription(e.target.value)} />

          {/**
           * Campo de preco — type="number" com:
           * - step="0.01" permite centavos (ex: 29.99)
           * - min="0" impede valores negativos
           * - inputProps passa atributos diretamente para o <input> HTML
           */}
          <TextField label="Preco" type="number" fullWidth required margin="normal"
            inputProps={{ step: '0.01', min: '0' }}
            value={price} onChange={(e) => setPrice(e.target.value)} />

          {/**
           * Select de categoria — carrega opcoes da API.
           * Cada MenuItem tem:
           * - key: id da categoria (para o React identificar cada item)
           * - value: id da categoria (UUID enviado ao backend como categoryId)
           * - children: nome da categoria (texto exibido ao usuario)
           */}
          <TextField label="Categoria" select fullWidth required margin="normal"
            value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
            ))}
          </TextField>

          <FormControlLabel
            control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
            label="Ativo" sx={{ mt: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/products')}>Cancelar</Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}
