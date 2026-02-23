/**
 * PrivateRoute — Guard de rota que protege páginas autenticadas.
 *
 * Comportamento:
 * 1. Enquanto isLoading = true (verificando sessão), mostra um spinner centralizado
 * 2. Se o usuário está autenticado, renderiza a rota filha (<Outlet />)
 * 3. Se NÃO está autenticado, redireciona para /login
 *
 * Uso no React Router:
 *   <Route element={<PrivateRoute />}>
 *     <Route path="/dashboard" element={<Dashboard />} />
 *   </Route>
 *
 * O <Outlet /> é um conceito do React Router v6 que renderiza a rota filha
 * correspondente ao path atual. Isso permite usar layout routes (rotas wrapper).
 */
import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

export default function PrivateRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  /** Exibe spinner enquanto verifica sessão (evita flash de redirecionamento) */
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  /** Se autenticado, renderiza rota filha; senão, redireciona para login */
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
