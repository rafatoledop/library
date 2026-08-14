import axios, { AxiosError } from 'axios';
import {
  AuthRequest,
  AuthResponse,
  UserRegisterRequest,
  BookResponse,
  BookCreateRequest,
  ExternalBookDto,
  LoanResponse,
  LoanCreateRequest,
  ReservationResponse,
  ReservationCreateRequest,
  AdminStatsResponse,
  UnblockUserRequest,
  ErrorResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const storedAuth = localStorage.getItem('library_auth_storage');
  if (storedAuth) {
    try {
      const parsed = JSON.parse(storedAuth);
      const token = parsed?.state?.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Error parsing token from storage', e);
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorResponse>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('library_auth_storage');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (credentials: AuthRequest): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
    return data;
  },
  register: async (userData: UserRegisterRequest): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/api/auth/register', userData);
    return data;
  },
};

export const booksApi = {
  getAll: async (): Promise<BookResponse[]> => {
    const { data } = await apiClient.get<BookResponse[]>('/api/books');
    return data;
  },
  create: async (bookData: BookCreateRequest): Promise<BookResponse> => {
    const { data } = await apiClient.post<BookResponse>('/api/books', bookData);
    return data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/books/${id}`);
  },
  lookupByIsbn: async (isbn: string): Promise<ExternalBookDto> => {
    const cleanIsbn = isbn.replace(/[-\s]/g, '');
    const { data } = await apiClient.get<ExternalBookDto>(`/api/books/lookup/${cleanIsbn}`);
    return data;
  },
};

export const loansApi = {
  create: async (loanData: LoanCreateRequest): Promise<LoanResponse> => {
    const { data } = await apiClient.post<LoanResponse>('/api/loans', loanData);
    return data;
  },
  returnBook: async (loanId: number): Promise<LoanResponse> => {
    const { data } = await apiClient.put<LoanResponse>(`/api/loans/${loanId}/return`);
    return data;
  },
  getMyLoans: async (email: string): Promise<LoanResponse[]> => {
    const { data } = await apiClient.get<LoanResponse[]>('/api/loans/mine', {
      params: { email },
    });
    return data;
  },
};

export const reservationsApi = {
  create: async (reservationData: ReservationCreateRequest): Promise<ReservationResponse> => {
    const { data } = await apiClient.post<ReservationResponse>('/api/reservations', reservationData);
    return data;
  },
  getMyReservations: async (email: string): Promise<ReservationResponse[]> => {
    const { data } = await apiClient.get<ReservationResponse[]>('/api/reservations/mine', {
      params: { email },
    });
    return data;
  },
};

export const adminApi = {
  getStats: async (): Promise<AdminStatsResponse> => {
    const { data } = await apiClient.get<AdminStatsResponse>('/api/admin/stats');
    return data;
  },
  unblockUser: async (userId: number, requestData: UnblockUserRequest): Promise<void> => {
    await apiClient.post(`/api/admin/users/${userId}/unblock`, requestData);
  },
};
