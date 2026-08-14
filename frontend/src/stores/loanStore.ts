import { create } from 'zustand';
import { LoanResponse, LoanCreateRequest } from '../types';
import { loansApi } from '../services/api';

interface LoanState {
  loans: LoanResponse[];
  isLoading: boolean;
  error: string | null;
  fetchMyLoans: (email: string) => Promise<void>;
  createLoan: (payload: LoanCreateRequest) => Promise<LoanResponse>;
  returnBook: (loanId: number, email?: string) => Promise<LoanResponse>;
}

export const useLoanStore = create<LoanState>((set, get) => ({
  loans: [],
  isLoading: false,
  error: null,

  fetchMyLoans: async (email: string) => {
    if (!email) return;
    set({ isLoading: true, error: null });
    try {
      const data = await loansApi.getMyLoans(email);
      set({ loans: Array.isArray(data) ? data : [], isLoading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error al cargar los préstamos';
      set({ error: msg, isLoading: false, loans: [] });
    }
  },

  createLoan: async (payload: LoanCreateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newLoan = await loansApi.create(payload);
      set({ loans: [newLoan, ...get().loans], isLoading: false });
      return newLoan;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error al solicitar el préstamo';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  returnBook: async (loanId: number, email?: string) => {
    set({ isLoading: true, error: null });
    try {
      const returnedLoan = await loansApi.returnBook(loanId);
      // Update the loan in list
      const updated = get().loans.map((l) => (l.id === loanId ? returnedLoan : l));
      set({ loans: updated, isLoading: false });
      if (email) {
        get().fetchMyLoans(email);
      }
      return returnedLoan;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error al devolver el libro';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },
}));
