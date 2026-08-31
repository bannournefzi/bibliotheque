import { Component, OnInit } from '@angular/core';
import { Book, BOOK_CATEGORIES, Category, categoryLabel } from '../../../../models/book.model';
import { BookService } from '../../../../services/book.service';
import { ReservationService } from '../../../../services/ReservationService';

@Component({
  selector: 'app-book-catalog',
  templateUrl: './book-catalog.component.html',
  styleUrls: ['./book-catalog.component.scss']
})
export class BookCatalogComponent implements OnInit {

  readonly categories = BOOK_CATEGORIES;

  books: Book[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  selectedBook: Book | null = null;
  searchTimer: any;

  reservingBookId: number | null = null;
  reservedBookIds = new Set<number>();
  reservationError = '';
  reservationSuccess = '';

  constructor(
  private bookService: BookService,
  private reservationService: ReservationService // ajoute cette injection
) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookService.getBooks(this.searchTerm, this.selectedCategory || undefined).subscribe({
      next: (books) => {
        this.books = books;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Impossible de charger le catalogue.';
      }
    });
  }

  reserveBook(book: Book): void {
  this.reservationError = '';
  this.reservationSuccess = '';
  this.reservingBookId = book.id;

  this.reservationService.reserveBook(book.id).subscribe({
    next: (reservation) => {
      this.reservedBookIds.add(book.id);
      this.reservingBookId = null;
      this.reservationSuccess =
        reservation.status === 'PRETE_A_RECUPERER'
          ? `"${book.title}" est réservé — disponible dès maintenant !`
          : `"${book.title}" est en liste d'attente, vous serez notifié.`;
      setTimeout(() => (this.reservationSuccess = ''), 4000);
    },
    error: (err) => {
      this.reservingBookId = null;
      this.reservationError =
        err?.error?.message || 'Impossible de réserver ce livre pour le moment.';
      setTimeout(() => (this.reservationError = ''), 4000);
    },
  });
}

  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadBooks(), 300);
  }

  onCategoryChange(): void {
    this.loadBooks();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.loadBooks();
  }

  coverUrl(book: Book): string {
    return this.bookService.getCoverUrl(book);
  }

  label(category: Category): string {
    return categoryLabel(category);
  }

  openDetail(book: Book): void {
    this.selectedBook = book;
  }

  closeDetail(): void {
    this.selectedBook = null;
  }
}