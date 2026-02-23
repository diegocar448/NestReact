import { Typography, Box, Paper, Grid } from "@mui/material";
import {
    Category as CategoryIcon,
    Inventory as ProductIcon,
    Build as OperationIcon,
    People as PeopleIcon,
} from "@mui/icons-material";
import { useAuth } from "../hooks/useAuth";

/**
 * Dashboard — pagina inicial apos login.
 *
 * Mostra um resumo visual com cards de acesso rapido a cada modulo.
 * O conteudo varia conforme a role do usuario:
 * - admin: ve todos os cards (incluindo Users, Roles, Permissions)
 * - manager/user: ve apenas Categories, Products, Operations
 *
 * Esta eh uma versao basica. Em producao, voce pode adicionar:
 * - Contadores reais (total de produtos, categorias, etc.) via API
 * - Graficos com bibliotecas como Chart.js ou Recharts
 * - Atividades recentes
 */
export default function Dashboard() {
    const { user, hasRole } = useAuth();

    // Cards visiveis para todos os usuarios autenticados
    const cards = [
        {
            title: "Categorias",
            icon: <CategoryIcon sx={{ fontSize: 40 }} />,
            color: "#1976d2",
        },
        {
            title: "Produtos",
            icon: <ProductIcon sx={{ fontSize: 40 }} />,
            color: "#2e7d32",
        },
        {
            title: "Operacoes",
            icon: <OperationIcon sx={{ fontSize: 40 }} />,
            color: "#ed6c02",
        },
    ];

    // Cards adicionais para admin
    if (hasRole(["admin"])) {
        cards.push({
            title: "Usuarios",
            icon: <PeopleIcon sx={{ fontSize: 40 }} />,
            color: "#9c27b0",
        });
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Bem-vindo, {user?.name}!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Role: {user?.roles?.map((r) => r.name).join(", ")}
            </Typography>

            <Grid container spacing={3}>
                {cards.map((card) => (
                    <Grid item xs={12} sm={6} md={3} key={card.title}>
                        <Paper
                            sx={{
                                p: 3,
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                borderLeft: `4px solid ${card.color}`,
                            }}
                            elevation={2}
                        >
                            <Box sx={{ color: card.color }}>{card.icon}</Box>
                            <Typography variant="h6">{card.title}</Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}
