/**
 * RoleRoute — Guard de rota que protege páginas por role (papel).
 *
 * Complementa o PrivateRoute: enquanto o PrivateRoute verifica se o usuário
 * está logado, o RoleRoute verifica se ele tem a role necessária.
 *
 * Comportamento:
 * - Se o usuário tem pelo menos UMA das roles informadas → renderiza a rota filha
 * - Se NÃO tem nenhuma das roles → redireciona para a home (/)
 *
 * Uso no React Router:
 *   <Route element={<RoleRoute roles={['admin']} />}>
 *     <Route path="/users" element={<UsersPage />} />
 *   </Route>
 *
 * Nota: este guard assume que o PrivateRoute já foi verificado antes
 * (ou seja, o usuário já está autenticado). Normalmente são aninhados:
 * PrivateRoute → RoleRoute → Página.
 */
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface RoleRouteProps {
  /** Lista de roles permitidas (lógica OR — basta ter UMA) */
  roles: string[];
}

export default function RoleRoute({ roles }: RoleRouteProps) {
  const { hasRole } = useAuth();
  return hasRole(roles) ? <Outlet /> : <Navigate to="/" replace />;
}
