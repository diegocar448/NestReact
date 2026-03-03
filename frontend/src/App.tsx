import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import PrivateRoute from './components/Guards/PrivateRoute';
import RoleRoute from './components/Guards/RoleRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CategoriesList from './pages/Categories/CategoriesList';
import CategoryForm from './pages/Categories/CategoryForm';
import ProductsList from './pages/Products/ProductsList';
import ProductForm from './pages/Products/ProductForm';
import OperationsList from './pages/Operations/OperationsList';
import OperationsForm from './pages/Operations/OperationsForm';
import UsersList from './pages/Users/UsersList';
import UserForm from './pages/Users/UserForm';
import RolesList from './pages/Roles/RolesList';
import RoleForm from './pages/Roles/RoleForm';
import PermissionsList from './pages/Permissions/PermissionsList';
import PermissionForm from './pages/Permissions/PermissionForm';

/**
 * Componente App — define TODAS as rotas da aplicacao.
 *
 * ESTRUTURA DE PROTECAO (nested routes):
 *
 * /login, /register                    -> PUBLICAS (qualquer um)
 * <PrivateRoute>                        -> Exige autenticacao (JWT valido)
 *   <MainLayout>                        -> Header + Sidebar + Outlet
 *     /                                 -> Dashboard (qualquer autenticado)
 *     /categories, /products            -> Listagem (qualquer autenticado)
 *     <RoleRoute roles={['admin', 'manager']}>
 *       /categories/new, /categories/:id/edit  -> Criar/editar (admin OU manager)
 *       /products/new, /products/:id/edit
 *       /operations/new, /operations/:id/edit
 *     <RoleRoute roles={['admin']}>
 *       /users, /roles, /permissions    -> Gestao ACL (SOMENTE admin)
 */
export default function App() {
  return (
    <Routes>
      {/* ======== ROTAS PUBLICAS ======== */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ======== ROTAS AUTENTICADAS ======== */}
      {/* PrivateRoute verifica JWT -> se invalido, redireciona para /login */}
      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>

          {/* Dashboard: qualquer usuario autenticado */}
          <Route path="/" element={<Dashboard />} />

          {/* Listagens: qualquer usuario autenticado (inclusive "user" com role basica) */}
          <Route path="/categories" element={<CategoriesList />} />
          <Route path="/operations" element={<OperationsList />} />
          <Route path="/products" element={<ProductsList />} />

          {/* ======== ADMIN + MANAGER: criar/editar ======== */}
          <Route element={<RoleRoute roles={['admin', 'manager']} />}>
            <Route path="/categories/new" element={<CategoryForm />} />
            <Route path="/categories/:id/edit" element={<CategoryForm />} />
            <Route path="/products/new" element={<ProductForm />} />
            <Route path="/products/:id/edit" element={<ProductForm />} />
            <Route path="/operations/new" element={<OperationsForm />} />
            <Route path="/operations/:id/edit" element={<OperationsForm />} />
          </Route>

          {/* ======== SOMENTE ADMIN: gestao de ACL ======== */}
          <Route element={<RoleRoute roles={['admin']} />}>
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/new" element={<UserForm />} />
            <Route path="/users/:id/edit" element={<UserForm />} />
            <Route path="/roles" element={<RolesList />} />
            <Route path="/roles/new" element={<RoleForm />} />
            <Route path="/roles/:id/edit" element={<RoleForm />} />
            <Route path="/permissions" element={<PermissionsList />} />
            <Route path="/permissions/new" element={<PermissionForm />} />
            <Route path="/permissions/:id/edit" element={<PermissionForm />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
