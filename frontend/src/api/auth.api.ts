/** API de Autenticacao — login, registro e perfil do usuario logado */
import api from './axios';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/auth.types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data).then((r) => r.data),

  getProfile: () =>
    api.get<User>('/auth/profile').then((r) => r.data),
};
