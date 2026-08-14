import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, Image as ImageIcon, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { bookCreateSchema, BookCreateFormData } from '../../schemas';
import { useBookStore } from '../../stores/bookStore';
import { toast } from 'sonner';

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({ isOpen, onClose }) => {
  const { createBook, lookupIsbn, isAutofillingIsbn } = useBookStore();
  const [autofillSuccess, setAutofillSuccess] = useState(false);
  const [autofillError, setAutofillError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookCreateFormData>({
    resolver: zodResolver(bookCreateSchema),
    defaultValues: {
      title: '',
      author: '',
      isbn: '',
      publicationYear: new Date().getFullYear(),
      coverUrl: '',
      subjects: '',
    },
  });

  const currentIsbn = watch('isbn');
  const currentCoverUrl = watch('coverUrl');

  const handleAutofillFromIsbn = async () => {
    setAutofillError(null);
    setAutofillSuccess(false);

    const cleanIsbn = currentIsbn?.replace(/[-\s]/g, '');
    if (!cleanIsbn || (cleanIsbn.length !== 10 && cleanIsbn.length !== 13)) {
      setAutofillError('Ingresa un ISBN válido de 10 o 13 dígitos para autocompletar');
      toast.error('ISBN inválido para autocompletar');
      return;
    }

    try {
      const data = await lookupIsbn(cleanIsbn);
      if (data.title) setValue('title', data.title, { shouldValidate: true });
      if (data.author) setValue('author', data.author, { shouldValidate: true });
      if (data.publicationYear) setValue('publicationYear', data.publicationYear, { shouldValidate: true });
      if (data.coverUrl) setValue('coverUrl', data.coverUrl, { shouldValidate: true });
      if (data.subjects) setValue('subjects', data.subjects, { shouldValidate: true });

      setAutofillSuccess(true);
      toast.success('¡Datos completados automáticamente desde OpenLibrary!');
    } catch (err: any) {
      setAutofillError(err.message || 'No se pudieron recuperar datos para este ISBN');
      toast.error('Error al autocompletar desde ISBN');
    }
  };

  const onSubmit = async (data: BookCreateFormData) => {
    try {
      await createBook(data);
      toast.success(`Libro "${data.title}" creado exitosamente`);
      reset();
      setAutofillSuccess(false);
      setAutofillError(null);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Error al registrar el libro');
    }
  };

  const handleClose = () => {
    reset();
    setAutofillSuccess(false);
    setAutofillError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo Libro en Catálogo"
      description="Ingresa los datos del libro o utiliza el autocompletado inteligente por ISBN."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* ISBN Field with Special Autocomplete Button */}
        <div className="bg-blue-50/70 dark:bg-blue-950/30 p-4 rounded-xl border border-blue-100 dark:border-blue-900/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300">
            ISBN (10 o 13 dígitos) *
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <input
                {...register('isbn')}
                placeholder="Ej. 9780132350884"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={handleAutofillFromIsbn}
              isLoading={isAutofillingIsbn}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-600/20 whitespace-nowrap"
            >
              Autocompletar desde ISBN
            </Button>
          </div>

          {errors.isbn && (
            <p className="text-xs text-rose-500 font-medium">{errors.isbn.message}</p>
          )}

          {autofillSuccess && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              ¡Metadatos obtenidos exitosamente! Revisa los campos abajo.
            </div>
          )}

          {autofillError && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-4 h-4" />
              {autofillError}
            </div>
          )}
        </div>

        {/* Title & Author */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Título del Libro *"
            placeholder="Ej. Clean Code"
            error={errors.title?.message}
            {...register('title')}
          />
          <Input
            label="Autor(es) *"
            placeholder="Ej. Robert C. Martin"
            error={errors.author?.message}
            {...register('author')}
          />
        </div>

        {/* Publication Year & Subjects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Año de Publicación *"
            type="number"
            placeholder="Ej. 2008"
            error={errors.publicationYear?.message}
            {...register('publicationYear', { valueAsNumber: true })}
          />
          <Input
            label="Géneros / Materias (Subjects)"
            placeholder="Ej. Software, Clean Code, OOP"
            error={errors.subjects?.message}
            {...register('subjects')}
          />
        </div>

        {/* Cover URL & Preview */}
        <div className="space-y-2">
          <Input
            label="URL de Portada"
            placeholder="https://covers.openlibrary.org/b/isbn/..."
            error={errors.coverUrl?.message}
            {...register('coverUrl')}
          />

          {currentCoverUrl && (
            <div className="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
              <img
                src={currentCoverUrl}
                alt="Vista previa de portada"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
                className="w-12 h-16 object-cover rounded shadow-sm"
              />
              <div className="text-xs text-slate-500">
                <p className="font-semibold text-slate-700 dark:text-slate-300">Vista previa de portada</p>
                <p className="truncate max-w-xs">{currentCoverUrl}</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            leftIcon={<BookOpen className="w-4 h-4" />}
          >
            Guardar Libro
          </Button>
        </div>
      </form>
    </Modal>
  );
};
