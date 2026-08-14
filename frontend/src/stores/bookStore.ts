import { create } from 'zustand';
import { BookResponse, BookCreateRequest, ExternalBookDto, ReservationResponse } from '../types';
import { booksApi, reservationsApi } from '../services/api';

interface BookState {
  books: BookResponse[];
  myReservations: ReservationResponse[];
  isLoading: boolean;
  isAutofillingIsbn: boolean;
  error: string | null;
  selectedBook: BookResponse | null;
  searchQuery: string;
  statusFilter: string;
  selectedGenre: string;
  fetchBooks: () => Promise<void>;
  fetchUserReservations: (email: string) => Promise<void>;
  addUserReservation: (bookId: number, email: string) => void;
  removeUserReservation: (bookId: number) => void;
  createBook: (bookData: BookCreateRequest) => Promise<BookResponse>;
  deleteBook: (id: number) => Promise<void>;
  lookupIsbn: (isbn: string) => Promise<ExternalBookDto>;
  setSelectedBook: (book: BookResponse | null) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (filter: string) => void;
  setSelectedGenre: (genre: string) => void;
  getFilteredBooks: () => BookResponse[];
  isBookReservedForUser: (book: BookResponse, userEmail?: string) => boolean;
}

export const useBookStore = create<BookState>((set, get) => ({
  books: [],
  myReservations: [],
  isLoading: false,
  isAutofillingIsbn: false,
  error: null,
  selectedBook: null,
  searchQuery: '',
  statusFilter: 'ALL',
  selectedGenre: 'ALL',

  fetchBooks: async () => {
    set({ isLoading: true, error: null });
    try {
      const books = await booksApi.getAll();
      set({ books, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Error al cargar los libros',
        isLoading: false,
      });
    }
  },

  fetchUserReservations: async (email: string) => {
    if (!email) return;
    try {
      const reservations = await reservationsApi.getMyReservations(email);
      set({ myReservations: reservations });
    } catch (err: any) {
      // Keep existing state
    }
  },

  addUserReservation: (bookId: number, email: string) => {
    set((state) => ({
      myReservations: [
        {
          id: Date.now(),
          bookId,
          bookTitle: '',
          waitingEmail: email,
          requestDate: new Date().toISOString(),
          statusCode: 'PENDIENTE',
          statusName: 'Pendiente',
        },
        ...state.myReservations,
      ],
    }));
  },

  removeUserReservation: (bookId: number) => {
    set((state) => ({
      myReservations: state.myReservations.filter((r) => r.bookId !== bookId),
    }));
  },

  createBook: async (bookData: BookCreateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newBook = await booksApi.create(bookData);
      set((state) => ({
        books: [newBook, ...state.books],
        isLoading: false,
      }));
      return newBook;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Error al registrar el libro';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  deleteBook: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await booksApi.delete(id);
      set((state) => ({
        books: state.books.filter((b) => b.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      const message = err.response?.data?.message || 'Error al eliminar el libro';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  lookupIsbn: async (isbn: string) => {
    set({ isAutofillingIsbn: true, error: null });
    try {
      const data = await booksApi.lookupByIsbn(isbn);
      set({ isAutofillingIsbn: false });
      return data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Error al consultar ISBN';
      set({ error: message, isAutofillingIsbn: false });
      throw new Error(message);
    }
  },

  setSelectedBook: (book) => set({ selectedBook: book }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setSelectedGenre: (selectedGenre) => set({ selectedGenre }),

  getFilteredBooks: () => {
    const { books, searchQuery, statusFilter, selectedGenre } = get();

    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.isbn.includes(searchQuery);

      const matchesStatus =
        statusFilter === 'ALL' || book.statusCode === statusFilter;

      const matchesGenre =
        selectedGenre === 'ALL' ||
        (book.subjects &&
          book.subjects.toLowerCase().includes(selectedGenre.toLowerCase()));

      return matchesSearch && matchesStatus && matchesGenre;
    });
  },

  isBookReservedForUser: (book: BookResponse, userEmail?: string) => {
    if (!userEmail) return false;
    const lowerEmail = userEmail.toLowerCase();

    if (
      book.statusCode === 'RESERVADO' &&
      (book.reservedForEmail?.toLowerCase() === lowerEmail ||
        book.reservedByEmail?.toLowerCase() === lowerEmail ||
        book.waitingEmail?.toLowerCase() === lowerEmail)
    ) {
      return true;
    }

    const { myReservations } = get();
    return myReservations.some(
      (r) =>
        r.bookId === book.id &&
        r.waitingEmail.toLowerCase() === lowerEmail &&
        (r.statusCode === 'NOTIFICADO' || r.statusCode === 'PENDIENTE')
    );
  },
}));
