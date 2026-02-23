/**
 * AuthContext — Contexto global de autenticação (React Context API).
 *
 * Este contexto centraliza todo o estado de autenticação da aplicação:
 * - user: dados do usuário logado (ou null)
 * - token: JWT armazenado no localStorage
 * - isAuthenticated: flag derivada (!!user)
 * - isLoading: true durante verificações de auth (login, carregamento inicial)
 * - login/register/logout: métodos para manipular a sessão
 * - hasRole/hasPermission: helpers de autorização (ACL) usados nos guards e componentes
 *
 * Fluxo de autenticação:
 * 1. Ao montar, verifica se há token no localStorage
 * 2. Se há token, chama GET /api/auth/me para validar e obter dados do usuário
 * 3. Se o token for inválido (401), faz logout automaticamente
 * 4. No login, salva o JWT no localStorage e busca o perfil
 * 5. No logout, remove o token e limpa o estado
 */
import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import type { User } from '../types/auth.types';

/**
 * Tipagem do contexto de autenticação.
 * Define todos os valores e métodos disponíveis para os consumidores.
 */
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  /** Verifica se o usuário tem pelo menos UMA das roles (lógica OR) */
  hasRole: (roles: string[]) => boolean;
  /** Verifica se o usuário tem uma permission específica */
  hasPermission: (permission: string) => boolean;
}

/**
 * Criação do contexto com valor inicial null! (non-null assertion).
 * Isso é seguro porque o AuthProvider sempre envolve os consumidores,
 * então o valor nunca será null em tempo de execução.
 */
export const AuthContext = createContext<AuthContextType>(null!);

/**
 * AuthProvider — Componente que envolve toda a aplicação e fornece o contexto de auth.
 * Deve ser colocado no topo da árvore de componentes (geralmente em main.tsx ou App.tsx).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  /**
   * Inicializa o token a partir do localStorage (lazy initializer do useState).
   * Isso permite que a sessão persista entre reloads da página.
   */
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  /** Começa como true porque precisa verificar se há sessão ativa */
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Logout — remove token do localStorage e limpa o estado.
   * useCallback evita recriações desnecessárias (estabilidade referencial).
   */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  /**
   * Efeito de montagem — verifica sessão existente.
   * Se há token salvo, tenta carregar o perfil do usuário via API.
   * Se o token for inválido (expirado ou adulterado), o interceptor do axios
   * retorna 401 e o catch faz logout automático.
   */
  useEffect(() => {
    if (token) {
      authApi.getProfile()
        .then(setUser)
        .catch(() => logout())
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  /**
   * Login — autentica o usuário e carrega seu perfil.
   * 1. Chama POST /api/auth/login com email e password
   * 2. Salva o JWT retornado no localStorage
   * 3. Busca o perfil completo (com roles e permissions) via GET /api/auth/me
   * 4. Atualiza o estado com os dados do usuário
   */
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.accessToken);
      setToken(res.accessToken);
      const userProfile = await authApi.getProfile();
      setUser(userProfile);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register — cria uma nova conta (não faz login automático).
   * Após o registro, o usuário precisa fazer login manualmente.
   */
  const register = async (name: string, email: string, password: string) => {
    await authApi.register({ name, email, password });
  };

  /**
   * hasRole — Verifica se o usuário possui pelo menos UMA das roles informadas.
   * Usa lógica OR: hasRole(['admin', 'manager']) = true se tiver admin OU manager.
   * Utilizado nos guards de rota (RoleRoute) e no Sidebar para controle de visibilidade.
   */
  const hasRole = (roles: string[]) => {
    if (!user) return false;
    return user.roles?.some((r) => roles.includes(r.name)) || false;
  };

  /**
   * hasPermission — Verifica se o usuário tem uma permission específica.
   * Exemplo: hasPermission('users.create') → true/false
   * As permissions são strings flat vindas do backend (já "achatadas" de todos os roles).
   */
  const hasPermission = (permission: string) => {
    if (!user) return false;
    return user.permissions?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: !!user, isLoading, login, register, logout, hasRole, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}
