import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Book, BOOK_CATEGORIES, Category, categoryLabel, CreateBookRequest, UpdateBookRequest } from '../../../../models/book.model';
import { BookService } from '../../../../services/book.service';

@Component({
  selector: 'app-book-management',
  templateUrl: './book-management.component.html',
  styleUrls: ['./book-management.component.scss']
})
export class BookManagementComponent implements OnInit {

  readonly categories = BOOK_CATEGORIES;

  books: Book[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  showModal: boolean = false;
  editMode: boolean = false;
  editingBookId: number | null = null;
  formError: string = '';
  isSaving: boolean = false;

  selectedCover: File | null = null;
  coverPreview: string = '';

  pendingDeleteId: number | null = null;

  bookForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private bookService: BookService
  ) {
    this.bookForm = this.fb.group({
      title: ['', [Validators.required]],
      author: ['', [Validators.required]],
      isbn: [''],
      category: ['ROMAN', [Validators.required]],
      description: [''],
      publicationYear: ['', [Validators.pattern(/^\d{4}$/)]],
      publisher: [''],
      language: [''],
      pageCount: ['', [Validators.pattern(/^\d+$/)]],
      quantity: [1, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookService.getBooks().subscribe({
      next: (books) => {
        this.books = books;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Impossible de charger la liste des livres.';
      }
    });
  }

  coverUrl(book: Book): string {
    return this.bookService.getCoverUrl(book);
  }

  label(category: Category): string {
    return categoryLabel(category);
  }

  openCreateModal(): void {
    this.editMode = false;
    this.editingBookId = null;
    this.formError = '';
    this.selectedCover = null;
    this.coverPreview = '';
    this.bookForm.reset({ category: 'ROMAN', quantity: 1 });
    this.showModal = true;
  }

  openEditModal(book: Book): void {
    this.editMode = true;
    this.editingBookId = book.id;
    this.formError = '';
    this.selectedCover = null;
    this.coverPreview = this.bookService.getCoverUrl(book);
    this.bookForm.patchValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? '',
      category: book.category,
      description: book.description ?? '',
      publicationYear: book.publicationYear ?? '',
      publisher: book.publisher ?? '',
      language: book.language ?? '',
      pageCount: book.pageCount ?? '',
      quantity: book.quantity
    });
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onCoverSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) {
      this.selectedCover = null;
      this.coverPreview = '';
      return;
    }

    this.selectedCover = file;
    const reader = new FileReader();
    reader.onload = () => this.coverPreview = String(reader.result);
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.formError = '';

    if (this.editMode) {
      this.updateBook();
    } else {
      this.createBook();
    }
  }

  toggleDeleteConfirm(bookId: number): void {
    this.pendingDeleteId = this.pendingDeleteId === bookId ? null : bookId;
  }

  confirmDelete(): void {
    if (this.pendingDeleteId === null) {
      return;
    }

    this.bookService.deleteBook(this.pendingDeleteId).subscribe({
      next: () => {
        this.pendingDeleteId = null;
        this.successMessage = 'Livre supprimé avec succès.';
        this.loadBooks();
      },
      error: (err) => {
        this.pendingDeleteId = null;
        this.errorMessage = err.error?.message || 'La suppression a échoué.';
      }
    });
  }

  private buildPayload(): CreateBookRequest | UpdateBookRequest {
    const value = this.bookForm.value;
    return {
      title: value.title,
      author: value.author,
      isbn: value.isbn || null,
      category: value.category,
      description: value.description || null,
      publicationYear: value.publicationYear ? Number(value.publicationYear) : null,
      publisher: value.publisher || null,
      language: value.language || null,
      pageCount: value.pageCount ? Number(value.pageCount) : null,
      quantity: Number(value.quantity)
    };
  }

  private createBook(): void {
    this.bookService.createBook(this.buildPayload(), this.selectedCover).subscribe({
      next: () => {
        this.isSaving = false;
        this.showModal = false;
        this.successMessage = 'Livre créé avec succès.';
        this.loadBooks();
      },
      error: (err) => {
        this.isSaving = false;
        this.formError = err.error?.message || 'Une erreur est survenue lors de la création.';
      }
    });
  }

  private updateBook(): void {
    if (this.editingBookId === null) {
      return;
    }

    this.bookService.updateBook(this.editingBookId, this.buildPayload(), this.selectedCover).subscribe({
      next: () => {
        this.isSaving = false;
        this.showModal = false;
        this.successMessage = 'Livre modifié avec succès.';
        this.loadBooks();
      },
      error: (err) => {
        this.isSaving = false;
        this.formError = err.error?.message || 'Une erreur est survenue lors de la modification.';
      }
    });
  }
}