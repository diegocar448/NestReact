import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Button,
} from "@mui/material";
import { Logout as LogoutIcon, DarkMode, LightMode } from "@mui/icons-material";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../contexts/ThemeContext";

/**
 * Header — barra superior fixa da aplicacao (AppBar do MUI).
 *
 * FUNCIONALIDADES:
 * 1. Exibe o titulo da aplicacao no lado esquerdo
 * 2. Mostra o nome do usuario logado
 * 3. Botao de toggle dark/light mode (se ThemeContext disponivel)
 * 4. Botao de logout no lado direito
 *
 * O zIndex alto (drawer + 1) garante que o Header fique ACIMA do Sidebar.
 * Isso eh necessario porque o Sidebar tem variant="permanent" (sempre visivel).
 */
export default function Header() {
    const { user, logout } = useAuth();
    const { mode, toggleTheme } = useTheme();

    return (
        <AppBar
            position="fixed"
            sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }} // Acima do Sidebar
        >
            <Toolbar>
                {/* Titulo da aplicacao */}
                <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
                    NestReact Admin
                </Typography>

                {/* Informacoes e acoes do usuario */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {/* Nome do usuario logado */}
                    <Typography variant="body2">{user?.name}</Typography>

                    {/* Toggle dark/light mode */}
                    <IconButton color="inherit" onClick={toggleTheme}>
                        {mode === 'dark' ? <LightMode /> : <DarkMode />}
                    </IconButton>

                    {/* Botao de logout */}
                    <Button
                        color="inherit"
                        startIcon={<LogoutIcon />}
                        onClick={logout}
                    >
                        Sair
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
