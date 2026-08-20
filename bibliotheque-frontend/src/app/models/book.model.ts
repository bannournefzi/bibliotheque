export type Category =
  | 'ROMAN'
  | 'SCIENCE_FICTION'
  | 'HISTOIRE'
  | 'BIOGRAPHIE'
  | 'JEUNESSE'
  | 'BD_MANGA'
  | 'ESSAI'
  | 'POESIE'
  | 'AUTRE';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  category: Category;
  description: string | null;
  publicationYear: number | null;
  publisher: string | null;
  language: string | null;
  pageCount: number | null;
  quantity: number;
  coverImageUrl: string | null;
  createdAt: string | null;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn?: string | null;
  category: Category;
  description?: string | null;
  publicationYear?: number | null;
  publisher?: string | null;
  language?: string | null;
  pageCount?: number | null;
  quantity: number;
}

export interface UpdateBookRequest {
  title: string;
  author: string;
  isbn?: string | null;
  category: Category;
  description?: string | null;
  publicationYear?: number | null;
  publisher?: string | null;
  language?: string | null;
  pageCount?: number | null;
  quantity: number;
}

// Catégories de livres — libellés français
export const BOOK_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'ROMAN', label: 'Roman' },
  { value: 'SCIENCE_FICTION', label: 'Science-fiction' },
  { value: 'HISTOIRE', label: 'Histoire' },
  { value: 'BIOGRAPHIE', label: 'Biographie' },
  { value: 'JEUNESSE', label: 'Jeunesse' },
  { value: 'BD_MANGA', label: 'BD & Manga' },
  { value: 'ESSAI', label: 'Essai' },
  { value: 'POESIE', label: 'Poésie' },
  { value: 'AUTRE', label: 'Autre' }
];

export function categoryLabel(category: Category): string {
  return BOOK_CATEGORIES.find(item => item.value === category)?.label ?? category;
}