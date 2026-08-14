import { create } from 'zustand';
import { AdminStatsResponse, UnblockUserRequest } from '../types';
import { adminApi } from '../services/api';

interface AdminState {
  stats: AdminStatsResponse | null;
  isLoading: boolean;
  error: string | null;
  fetchStats: () => Promise<void>;
  unblockUser: (userId: number, requestData: UnblockUserRequest) => Promise<void>;
}

export const useAdminStore = create<AdminState>((set) => ({
  stats: null,
  isLoading: false,
  error: null,

  fetchStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await adminApi.getStats();
      set({ stats, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Error al cargar estadísticas',
        isLoading: false,
      });
    }
  },

  unblockUser: async (userId: number, requestData: UnblockUserRequest) => {
    set({ isLoading: true, error: null });
    try {
      await adminApi.unblockUser(userId, requestData);
      set({ isLoading: false });
    } catch (err: any) {
      const message = err.response?.data?.message || 'Error al desbloquear usuario';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },
}));
