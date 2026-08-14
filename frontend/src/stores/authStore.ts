import { create } from 'zustand';
import { AuthResponse } from '../types';
import { authApi } from '../services/api';

interface AuthState {
  user: AuthResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password?: string) => Promise<void>;
  register: (name: string, email: string, password?: string, role?: 'ADMIN' | 'BIBLIOTECARIO') => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const getStoredAuth = (): { user: AuthResponse | null; token: string | null } => {
  try {
    const token = localStorage.getItem('library_auth_token');
    const storedUser = localStorage.getItem('library_auth_user');
    if (token && storedUser) {
      return { token, user: JSON.parse(storedUser) };
    }
  } catch (e) {
    console.error('Error loading stored auth', e);
  }
  return { token: null, user: null };
};

const initial = getStoredAuth();

export const useAuthStore = create<AuthState>((set) => ({
  user: initial.user,
  token: initial.token,
  isAuthenticated: !!initial.token,
  isLoading: false,
  error: null,

  login: async (email: string, password = '') => {
    set({ isLoading: true, error: null });
    try {
      const authData = await authApi.login({ email, password });
      localStorage.setItem('library_auth_token', authData.token);
      localStorage.setItem('library_auth_user', JSON.stringify(authData));

      set({
        user: authData,
        token: authData.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error al iniciar sesión';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  register: async (name: string, email: string, password = '', role = 'BIBLIOTECARIO') => {
    set({ isLoading: true, error: null });
    try {
      await authApi.register({ name, email, password, role });
      // Automatically log in after registration
      const authData = await authApi.login({ email, password });

      localStorage.setItem('library_auth_token', authData.token);
      localStorage.setItem('library_auth_user', JSON.stringify(authData));

      set({
        user: authData,
        token: authData.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error al registrar usuario';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  logout: () => {
    localStorage.removeItem('library_auth_token');
    localStorage.removeItem('library_auth_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
