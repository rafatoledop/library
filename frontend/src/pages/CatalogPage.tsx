import React, { useState, useEffect } from 'react';
import { useBookStore } from '../stores/bookStore';
import { useAuthStore } from '../stores/authStore';
import { BookCard } from '../components/catalog/BookCard';
import { BookFormModal } from '../components/catalog/BookFormModal';
import { BorrowModal } from '../components/catalog/BorrowModal';
import { Button } from '../components/common/Button';
import { BookResponse, ExternalBookDto } from '../types';
import { fetchBookByIsbn } from '../services/isbnService';
import { reservationsApi } from '../services/api';
import { Search, Plus, RefreshCw, Library, Sparkles, BookOpen, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';

export const CatalogPage: React.FC = () => {
  const {
    books,
    searchQuery,
    statusFilter,
    isLoading,
    error,
    fetchBooks,
    setSearchQuery,
    setStatusFilter,
    getFilteredBooks,
  } = useBookStore();

  const { user } = useAuthStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedBookForBorrow, setSelectedBookForBorrow] = useState<BookResponse | null>(null);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);

  // Free ISBN search state inside Catalog
  const [isbnSearchInput, setIsbnSearchInput] = useState('');
  const [isSearchingIsbnApi, setIsSearchingIsbnApi] = useState(false);
  const [isbnApiResult, setIsbnApiResult] = useState<ExternalBookDto | null>(null);
  const [isbnApiError, setIsbnApiError] = useState<string | null>(null);

  useEffect(() => {
    fetchBooks();
    if (user?.email) {
      useBookStore.getState().fetchUserReservations(user.email);
    }
  }, [user?.email]);

  const filteredBooks = getFilteredBooks();

  const handleOpenBorrow = (book: BookResponse) => {
    setSelectedBookForBorrow(book);
    setIsBorrowModalOpen(true);
  };

  const handleReserve = async (book: BookResponse) => {
    const email = user?.email || prompt('Ingresa tu correo para confirmar la reserva:');
    if (!email) return;

    try {
      await reservationsApi.create({ bookId: book.id, waitingEmail: email });
      toast.success(`Reserva creada para "${book.title}"`);
      useBookStore.getState().addUserReservation(book.id, email);
      fetchBooks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al reservar el libro');
    }
  };

  // Direct Free ISBN Search (checks DB and queries API)
  const handleDirectIsbnSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsbnApiError(null);
    setIsbnApiResult(null);

    const clean = isbnSearchInput.replace(/[-\s]/g, '');
    if (!clean) {
      setIsbnApiError('Ingresa un número de ISBN');
      return;
    }

    // 1. Check if it's already in the catalog
    const foundInDb = books.find((b) => b.isbn.replace(/[-\s]/g, '') === clean);
    if (foundInDb) {
      setSearchQuery(clean);
      toast.success(`Libro encontrado en el catálogo: "${foundInDb.title}"`);
    }

    // 2. Query API lookup
    setIsSearchingIsbnApi(true);
    try {
      const apiData = await fetchBookByIsbn(clean);
      setIsbnApiResult(apiData);
    } catch (err: any) {
      if (!foundInDb) {
        setIsbnApiError(err.message || 'No se encontró el libro con ese ISBN');
      }
    } finally {
      setIsSearchingIsbnApi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Catálogo de Libros
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Búsqueda y gestión de ejemplares en el sistema.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              fetchBooks();
              if (user?.email) {
                useBookStore.getState().fetchUserReservations(user.email);
              }
            }}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Actualizar
          </Button>

          {user?.role === 'ADMIN' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Nuevo Libro
            </Button>
          )}
        </div>
      </div>

      {/* Free ISBN Lookup Box (Available for Bibliotecario and Admin) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Search className="w-4 h-4 text-blue-600" />
            <span>Búsqueda Libre por ISBN (Catálogo o API)</span>
          </div>
          {isbnApiResult && (
            <button
              onClick={() => setIsbnApiResult(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cerrar consulta
            </button>
          )}
        </div>

        <form onSubmit={handleDirectIsbnSearch} className="flex gap-2">
          <input
            type="text"
            value={isbnSearchInput}
            onChange={(e) => setIsbnSearchInput(e.target.value)}
            placeholder="Ingresa un ISBN (ej: 9780132350884, 9780451524935)..."
            className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSearchingIsbnApi}
          >
            Buscar ISBN
          </Button>
        </form>

        {isbnApiError && (
          <p className="text-xs text-rose-500 font-medium">{isbnApiError}</p>
        )}

        {/* Free ISBN Search Result Card */}
        {isbnApiResult && (
          <div className="flex gap-4 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
            {(isbnApiResult.coverUrl || isbnApiResult.isbn) && (
              <img
                src={
                  isbnApiResult.coverUrl ||
                  `https://covers.openlibrary.org/b/isbn/${isbnApiResult.isbn?.replace(/[-\s]/g, '')}-M.jpg`
                }
                alt={isbnApiResult.title || 'Portada'}
                className="w-16 h-22 object-cover rounded-lg bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}
            <div className="space-y-1 flex-1 min-w-0 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                  {isbnApiResult.title}
                </span>
                {books.some((b) => b.isbn.replace(/[-\s]/g, '') === isbnApiResult.isbn?.replace(/[-\s]/g, '')) ? (
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                    En catálogo
                  </span>
                ) : (
                  <span className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded-full font-semibold">
                    Consulta API
                  </span>
                )}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                Autor: <span className="font-medium">{isbnApiResult.author || 'Desconocido'}</span>
              </div>
              <div className="text-slate-500 text-[11px] flex flex-wrap gap-3">
                {isbnApiResult.publicationYear && (
                  <span>Año: <strong>{isbnApiResult.publicationYear}</strong></span>
                )}
                {isbnApiResult.isbn && (
                  <span>ISBN: <strong className="font-mono">{isbnApiResult.isbn}</strong></span>
                )}
              </div>
              {isbnApiResult.subjects && (
                <div className="text-[11px] text-slate-500 line-clamp-1 mt-1">
                  Materias: {isbnApiResult.subjects}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Catalog Search & Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar catálogo por título, autor o ISBN..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto">
          {(['ALL', 'DISPONIBLE', 'PRESTADO', 'RESERVADO'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {status === 'ALL' ? 'Todos' : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
          {error}
        </div>
      )}

      {/* Book Grid */}
      {filteredBooks.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
          <Library className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {isLoading ? 'Cargando libros del servidor...' : 'No hay libros en el catálogo con los filtros actuales'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onBorrow={handleOpenBorrow}
              onReserve={handleReserve}
            />
          ))}
        </div>
      )}

      {/* Create Book Modal (with ISBN Autocomplete - ADMIN Only) */}
      {user?.role === 'ADMIN' && (
        <BookFormModal
          isOpen={isCreateModalOpen}
          onClose={() => {
            setIsCreateModalOpen(false);
            fetchBooks();
          }}
        />
      )}

      {/* Borrow Loan Modal */}
      <BorrowModal
        book={selectedBookForBorrow}
        isOpen={isBorrowModalOpen}
        onClose={() => {
          setIsBorrowModalOpen(false);
          setSelectedBookForBorrow(null);
          fetchBooks();
        }}
      />
    </div>
  );
};
