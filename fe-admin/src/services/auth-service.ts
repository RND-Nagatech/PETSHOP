import { api } from './api';
import type { AuthTokens, AuthUser } from '../types/auth';

export interface LoginPayload {
  email: string;
  password: string;
}

export async function login(payload: LoginPayload) {
  const response = await api.post('/auth/login', payload);
  return response.data.data as { user: AuthUser } & AuthTokens;
}

export async function logout() {
  await api.post('/auth/logout');
}
