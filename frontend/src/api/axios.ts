/**
 * =============================================================================
 * CONFIGURACAO DO AXIOS (axios.ts)
 * =============================================================================
 *
 * Cria uma instancia centralizada do Axios com:
 *   - baseURL apontando para a API do backend (/api)
 *   - Interceptor de REQUEST: injeta o token JWT em todas as chamadas
 *   - Interceptor de RESPONSE: redireciona para /login ao receber 401
 *
 * Todas as APIs do frontend (authApi, usersApi, etc.) importam esta instancia.
 * =============================================================================
 */
import axios from 'axios';

// Cria instancia do Axios com baseURL da API.
// import.meta.env.VITE_API_URL permite configurar via .env do Vite.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000/api`,
});

// INTERCEPTOR DE REQUEST: Adiciona "Authorization: Bearer <token>" em toda requisicao
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// INTERCEPTOR DE RESPONSE: Se a API retornar 401 (token invalido/expirado),
// remove o token do localStorage e redireciona para a tela de login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
