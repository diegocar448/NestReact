import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import App from './App';

/**
 * Ponto de entrada do frontend.
 *
 * HIERARQUIA DE PROVIDERS (de fora pra dentro):
 * 1. StrictMode         -> Ativa verificacoes extras de desenvolvimento (React)
 * 2. ThemeProvider       -> Gerencia dark/light mode (MUI)
 * 3. LocalizationProvider -> Configura biblioteca de datas para DatePicker (dayjs)
 * 4. BrowserRouter       -> Habilita roteamento SPA (History API do browser)
 * 5. AuthProvider        -> Gerencia autenticacao (user, token, login, logout)
 * 6. App                 -> Componente raiz com todas as rotas
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </LocalizationProvider>
    </ThemeProvider>
  </StrictMode>,
);
