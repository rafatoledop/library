export type UserRole = 'ADMIN' | 'BIBLIOTECARIO' | 'LECTOR';

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'BIBLIOTECARIO';
  blocked: boolean;
  blockedUntil?: string | null;
  lateReturnsCount: number;
}

export interface AuthRequest {
  email: string;
  password?: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  role: 'ADMIN' | 'BIBLIOTECARIO';
  name?: string;
}

export interface UserRegisterRequest {
  name: string;
  email: string;
  password?: string;
  role: 'ADMIN' | 'BIBLIOTECARIO';
}

export interface BookResponse {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  statusCode: 'DISPONIBLE' | 'PRESTADO' | 'RESERVADO';
  statusName: string;
  coverUrl?: string | null;
  subjects?: string | null;
  reservedForEmail?: string | null;
  reservedByEmail?: string | null;
  waitingEmail?: string | null;
}

export interface BookCreateRequest {
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  coverUrl?: string;
  subjects?: string;
}

export interface ExternalBookDto {
  title?: string;
  author?: string;
  isbn?: string;
  coverUrl?: string;
  subjects?: string;
  publicationYear?: number;
}

export interface LoanResponse {
  id: number;
  bookId: number;
  bookTitle: string;
  borrowerName: string;
  borrowerEmail: string;
  loanDate: string;
  dueDate: string;
  returnDate?: string | null;
  reminderSentAt?: string | null;
  overdueNoticeSentAt?: string | null;
  isLate: boolean;
  coverUrl?: string;
}

export interface LoanCreateRequest {
  bookId: number;
  borrowerName: string;
  borrowerEmail: string;
}

export interface ReservationResponse {
  id: number;
  bookId: number;
  bookTitle: string;
  waitingEmail: string;
  requestDate: string;
  statusCode: string;
  statusName: string;
}

export interface ReservationCreateRequest {
  bookId: number;
  waitingEmail: string;
}

export interface AdminStatsResponse {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  reservedBooks: number;
  activeLoans: number;
  pendingReservations: number;
  blockedUsers: number;
}

export interface UnblockUserRequest {
  adminEmail: string;
  reason?: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  timestamp?: string;
}
