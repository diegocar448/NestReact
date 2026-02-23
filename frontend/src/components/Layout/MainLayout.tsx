/**
 * MainLayout — Layout principal da aplicação autenticada.
 *
 * Estrutura visual:
 * ┌──────────────────────────────────────────┐
 * │              Header (AppBar)             │
 * ├──────────┬───────────────────────────────┤
 * │          │                               │
 * │ Sidebar  │       Conteúdo (<Outlet />)   │
 * │ (Drawer) │                               │
 * │          │                               │
 * └──────────┴───────────────────────────────┘
 *
 * - Header: barra superior fixa com título e botão de logout
 * - Sidebar: menu lateral permanente com links de navegação
 * - Outlet: área de conteúdo onde as rotas filhas são renderizadas
 * - O <Toolbar /> vazio serve como espaçador para compensar a altura do Header fixo
 *
 * Este layout é usado como rota wrapper no React Router:
 *   <Route element={<MainLayout />}>
 *     <Route path="/" element={<Dashboard />} />
 *     <Route path="/products" element={<Products />} />
 *   </Route>
 */
import { Box, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

export default function MainLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <Header />
      <Sidebar />
      {/* Área de conteúdo principal — ocupa todo o espaço restante */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {/* Toolbar vazio: espaçador para compensar o Header fixo (position: fixed) */}
        <Toolbar />
        {/* Outlet renderiza a rota filha correspondente ao path atual */}
        <Outlet />
      </Box>
    </Box>
  );
}
