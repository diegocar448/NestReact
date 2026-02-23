/**
 * Hook useAuth — atalho para acessar o AuthContext.
 *
 * Em vez de importar useContext e AuthContext em cada componente,
 * basta usar: const { user, login, hasRole } = useAuth();
 *
 * Este padrão é comum em React: encapsular useContext em um hook
 * customizado para simplificar o consumo e facilitar a refatoração futura.
 */
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export const useAuth = () => useContext(AuthContext);
