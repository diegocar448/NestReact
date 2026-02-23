/**
 * Sidebar — Menu lateral permanente de navegação.
 *
 * Características:
 * - Drawer permanente (sempre visível, não colapsável)
 * - Largura fixa de 240px
 * - Destaca o item ativo comparando location.pathname com o path do menu
 * - Implementa controle de acesso (ACL) no nível de UI:
 *   menus de admin (Usuários, Roles, Permissões) só aparecem para quem tem role 'admin'
 *
 * Nota: o controle de visibilidade aqui é apenas cosmético (UX).
 * A segurança real é feita no backend pelos guards (JwtAuthGuard + RolesGuard).
 * Mesmo que alguém manipule o frontend, as rotas da API são protegidas.
 */
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon, Category as CategoryIcon,
  Inventory as ProductIcon, People as PeopleIcon,
  Build as OperationIcon, Security as RolesIcon, VpnKey as PermissionsIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/** Largura fixa do drawer lateral */
const DRAWER_WIDTH = 240;

export default function Sidebar() {
  const navigate = useNavigate();
  /** useLocation retorna o path atual — usado para destacar o item de menu ativo */
  const location = useLocation();
  const { hasRole } = useAuth();

  /** Itens de menu visíveis para todos os usuários autenticados */
  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Categorias', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Produtos', icon: <ProductIcon />, path: '/products' },
    { text: 'Operacoes', icon: <OperationIcon />, path: '/operations' },
  ];

  /**
   * Menus administrativos (ACL) — só aparecem para quem tem role 'admin'.
   * Esses menus dão acesso ao gerenciamento de Usuários, Roles e Permissões.
   * A verificação é feita via hasRole() do AuthContext.
   */
  if (hasRole(['admin'])) {
    menuItems.push(
      { text: 'Usuarios', icon: <PeopleIcon />, path: '/users' },
      { text: 'Roles', icon: <RolesIcon />, path: '/roles' },
      { text: 'Permissoes', icon: <PermissionsIcon />, path: '/permissions' },
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH, flexShrink: 0,
        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
      }}
    >
      {/* Toolbar vazio: espaçador para alinhar abaixo do Header fixo */}
      <Toolbar />
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            /** selected=true destaca visualmente o item do menu correspondente à rota atual */
            selected={location.pathname === item.path}
            onClick={() => navigate(item.path)}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
}
