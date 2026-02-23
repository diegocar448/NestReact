import { useState } from "react";
import {
    Box,
    Paper,
    TextField,
    Button,
    Typography,
    Alert,
    Link as MuiLink,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/**
 * Register — pagina publica de cadastro de novos usuarios.
 *
 * FLUXO:
 * 1. Usuario preenche nome, email e senha
 * 2. Ao clicar "Cadastrar", chama register() do AuthContext
 * 3. register() faz POST /api/auth/register
 * 4. Se sucesso, redireciona para /login (NAO faz login automatico)
 * 5. Se erro (email ja existe), mostra mensagem de erro
 *
 * NOTA: Usuarios registrados por esta pagina NAO recebem role nenhuma.
 * O admin deve atribuir roles manualmente pela pagina de Users.
 */
export default function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await register(name, email, password);
            navigate("/login"); // Redireciona para login apos cadastro bem-sucedido
        } catch (err: any) {
            setError(err.response?.data?.message || "Erro ao cadastrar");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "background.default",
            }}
        >
            <Paper sx={{ p: 4, maxWidth: 400, width: "100%" }} elevation={3}>
                <Typography variant="h5" align="center" gutterBottom>
                    Cadastro
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        label="Nome"
                        fullWidth
                        required
                        margin="normal"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        fullWidth
                        required
                        margin="normal"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        label="Senha"
                        type="password"
                        fullWidth
                        required
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        size="large"
                        disabled={loading}
                        sx={{ mt: 2 }}
                    >
                        {loading ? "Cadastrando..." : "Cadastrar"}
                    </Button>
                </form>

                <Typography align="center" sx={{ mt: 2 }}>
                    Ja tem conta?{" "}
                    <MuiLink component={Link} to="/login">
                        Faca login
                    </MuiLink>
                </Typography>
            </Paper>
        </Box>
    );
}
