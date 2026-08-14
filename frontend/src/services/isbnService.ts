import { booksApi } from './api';
import { ExternalBookDto } from '../types';

export const fetchBookByIsbn = async (isbn: string): Promise<ExternalBookDto> => {
  const cleanIsbn = isbn.replace(/[-\s]/g, '');

  if (!cleanIsbn) {
    throw new Error('ISBN no puede estar vacío');
  }

  return await booksApi.lookupByIsbn(cleanIsbn);
};
