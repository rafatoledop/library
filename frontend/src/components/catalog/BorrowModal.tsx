import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookResponse } from '../../types';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { loanCreateSchema, LoanCreateFormData } from '../../schemas';
import { useLoanStore } from '../../stores/loanStore';
import { useAuthStore } from '../../stores/authStore';
import { useBookStore } from '../../stores/bookStore';
import { toast } from 'sonner';
import { BookOpen } from 'lucide-react';

interface BorrowModalProps {
  book: BookResponse | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BorrowModal: React.FC<BorrowModalProps> = ({ book, isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { createLoan } = useLoanStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoanCreateFormData>({
    resolver: zodResolver(loanCreateSchema),
    values: {
      bookId: book?.id || 0,
      borrowerName: user?.name || user?.email?.split('@')[0] || '',
      borrowerEmail: user?.email || '',
    },
  });

  if (!book) return null;

  const onSubmit = async (data: LoanCreateFormData) => {
    try {
      await createLoan(data);
      useBookStore.getState().removeUserReservation(data.bookId);
      toast.success(`Préstamo registrado exitosamente para "${book.title}"`);
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Error al procesar el préstamo');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Solicitar Préstamo de Libro"
      description={`Confirmación de préstamo para: ${book.title}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...register('bookId', { valueAsNumber: true })} />

        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
          <div className="font-bold text-slate-900 dark:text-white">{book.title}</div>
          <div className="text-slate-500">Autor: {book.author} | ISBN: {book.isbn}</div>
        </div>

        <Input
          label="Nombre del Solicitante *"
          placeholder="Nombre completo"
          error={errors.borrowerName?.message}
          {...register('borrowerName')}
        />

        <Input
          label="Correo Electrónico del Solicitante *"
          type="email"
          placeholder="correo@ejemplo.com"
          error={errors.borrowerEmail?.message}
          {...register('borrowerEmail')}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            leftIcon={<BookOpen className="w-4 h-4" />}
          >
            Confirmar Préstamo
          </Button>
        </div>
      </form>
    </Modal>
  );
};
