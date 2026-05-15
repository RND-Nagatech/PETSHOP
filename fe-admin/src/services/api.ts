import axios from 'axios';
import { useAuthStore } from '../store/auth-store';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1',
});

let refreshing: Promise<string> | null = null;

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().tokens?.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      const baseUrl =
        import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
      error.message = `Backend tidak bisa dihubungi (${baseUrl}). Pastikan backend sudah berjalan.`;
      return Promise.reject(error);
    }

    const original = error.config;
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    const auth = useAuthStore.getState();
    const refreshToken = auth.tokens?.refreshToken;
    if (!refreshToken) {
      auth.clearSession();
      return Promise.reject(error);
    }

    original._retry = true;
    if (!refreshing) {
      refreshing = api
        .post('/auth/refresh', { refreshToken })
        .then((res) => {
          const payload = res.data.data;
          auth.setSession(payload.user, {
            accessToken: payload.accessToken,
            refreshToken: payload.refreshToken,
            expiresIn: payload.expiresIn,
          });
          return payload.accessToken as string;
        })
        .finally(() => {
          refreshing = null;
        });
    }

    const newToken = await refreshing;
    original.headers.Authorization = `Bearer ${newToken}`;
    return api(original);
  },
);
