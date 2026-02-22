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

const DRAWER_WIDTH = 240;

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasRole } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Categorias', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Produtos', icon: <ProductIcon />, path: '/products' },
    { text: 'Operacoes', icon: <OperationIcon />, path: '/operations' },
  ];

  // Menus de admin (ACL) — so aparecem para quem tem role admin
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
      <Toolbar />
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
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
