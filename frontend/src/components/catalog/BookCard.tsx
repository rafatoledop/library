import React from 'react';
import { BookResponse } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { BookOpen, Calendar, BookmarkPlus, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useBookStore } from '../../stores/bookStore';

interface BookCardProps {
  book: BookResponse;
  onBorrow: (book: BookResponse) => void;
  onReserve?: (book: BookResponse) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onBorrow, onReserve }) => {
  const { user } = useAuthStore();
  const { isBookReservedForUser } = useBookStore();

  const isAvailable = book.statusCode === 'DISPONIBLE';
  const isBorrowed = book.statusCode === 'PRESTADO';
  const isReserved = book.statusCode === 'RESERVADO';

  // Check if reserved for current logged in user
  const isReservedForMe = isReserved && isBookReservedForUser(book, user?.email);
  const isReservedForOther = isReserved && !isReservedForMe;

  const defaultCover = `https://covers.openlibrary.org/b/isbn/${book.isbn.replace(/[-\s]/g, '')}-M.jpg`;

  return (
    <div
      className={`group bg-white dark:bg-slate-900 border rounded-2xl p-4 shadow-sm transition-all duration-300 flex flex-col justify-between ${
        isReservedForMe
          ? 'border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/10'
          : 'border-slate-200/80 dark:border-slate-800/80 hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-900/50'
      }`}
    >
      <div>
        {/* Book Cover and Status Header */}
        <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-4 shadow-inner">
          <img
            src={book.coverUrl || defaultCover}
            alt={book.title}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=60';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges based on reservation ownership & status */}
          <div className="absolute top-2.5 right-2.5">
            {isReservedForMe ? (
              <Badge
                variant="success"
                dot
                className="bg-emerald-600 text-white border-emerald-500 shadow-md font-bold text-[11px] animate-pulse"
              >
                Listo para ti (Reserva disponible)
              </Badge>
            ) : isAvailable ? (
              <Badge variant="success" dot>
                Disponible
              </Badge>
            ) : isBorrowed ? (
              <Badge variant="warning" dot>
                Prestado
              </Badge>
            ) : (
              <Badge variant="neutral" dot className="bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300">
                Reservado
              </Badge>
            )}
          </div>
        </div>

        {/* Book Details */}
        <div className="space-y-1.5">
          <h3
            className="font-bold text-base text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 transition-colors"
            title={book.title}
          >
            {book.title}
          </h3>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 line-clamp-1">
            {book.author}
          </p>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {book.publicationYear}
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              ISBN: {book.isbn}
            </span>
          </div>

          {book.subjects && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 bg-slate-50 dark:bg-slate-800/40 px-2 py-1 rounded-md mt-2">
              {book.subjects}
            </p>
          )}

          {/* Reserved for user prompt */}
          {isReservedForMe && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Tu reserva está lista. Puedes tomar el libro ahora.</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons based on reservation & availability rules */}
      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
        {isAvailable || isReservedForMe ? (
          /* Book is either Available or Reserved specifically for current user */
          <Button
            variant="primary"
            size="sm"
            onClick={() => onBorrow(book)}
            className={`w-full justify-center shadow-sm ${
              isReservedForMe
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                : 'shadow-blue-500/20'
            }`}
            leftIcon={<BookOpen className="w-4 h-4" />}
          >
            Solicitar Préstamo
          </Button>
        ) : isReservedForOther ? (
          /* Book is Reserved by someone else -> Disabled button with tooltip */
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="Este libro está reservado por otro usuario"
            className="w-full justify-center opacity-60 cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 border border-slate-200 dark:border-slate-700"
            leftIcon={<Lock className="w-3.5 h-3.5" />}
          >
            Reservado por otro usuario
          </Button>
        ) : (
          /* Book is Borrowed (PRESTADO) -> Option to Reserve */
          <Button
            variant="outline"
            size="sm"
            onClick={() => onReserve && onReserve(book)}
            className="w-full justify-center text-slate-600 dark:text-slate-300"
            leftIcon={<BookmarkPlus className="w-4 h-4" />}
          >
            Reservar Libro
          </Button>
        )}
      </div>
    </div>
  );
};
