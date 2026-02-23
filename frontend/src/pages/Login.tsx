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
 * Login — pagina publica de autenticacao.
 *
 * FLUXO:
 * 1. Usuario preenche email e senha
 * 2. Ao clicar "Entrar", chama login() do AuthContext
 * 3. login() faz POST /api/auth/login e salva o JWT
 * 4. Se sucesso, navega para "/" (Dashboard)
 * 5. Se erro (credenciais incorretas), mostra mensagem de erro
 *
 * DESIGN:
 * - Centralizado na tela com maxWidth de 400px
 * - Paper com elevacao para dar destaque ao formulario
 * - Link para pagina de registro para novos usuarios
 */
export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); // Evita reload da pagina (comportamento padrao de forms)
        setError(""); // Limpa erro anterior
        setLoading(true);

        try {
            await login(email, password); // Chama AuthContext.login()
            navigate("/"); // Redireciona para Dashboard
        } catch (err: any) {
            // Mostra mensagem de erro da API ou mensagem generica
            setError(err.response?.data?.message || "Erro ao fazer login");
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
                    Login
                </Typography>

                {/* Alert de erro — so aparece quando ha erro */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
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
                        {loading ? "Entrando..." : "Entrar"}
                    </Button>
                </form>

                <Typography align="center" sx={{ mt: 2 }}>
                    Nao tem conta?{" "}
                    <MuiLink component={Link} to="/register">
                        Cadastre-se
                    </MuiLink>
                </Typography>
            </Paper>
        </Box>
    );
}
