import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { BookManagementComponent } from './book-management.component';
import { BookService } from '../../../../services/book.service';
import { Book } from '../../../../models/book.model';

describe('BookManagementComponent', () => {
  let component: BookManagementComponent;
  let fixture: ComponentFixture<BookManagementComponent>;

  const mockBooks: Book[] = [
    {
      id: 1,
      title: 'Le Petit Prince',
      author: 'Antoine de Saint-Exupery',
      isbn: '9782070612758',
      category: 'JEUNESSE',
      description: null,
      publicationYear: 1943,
      publisher: null,
      language: null,
      pageCount: 96,
      quantity: 5,
      coverImageUrl: '/uploads/books/cover.png',
      createdAt: '2026-01-01T10:00:00'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, FormsModule],
      declarations: [BookManagementComponent],
      providers: [
        {
          provide: BookService,
          useValue: {
            getBooks: () => of(mockBooks),
            createBook: () => of({}),
            updateBook: () => of({}),
            deleteBook: () => of({}),
            getCoverUrl: (book: Book) => book.coverImageUrl ? `http://localhost:8081${book.coverImageUrl}` : ''
          }
        }
      ]
    });
    fixture = TestBed.createComponent(BookManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load books on init', () => {
    expect(component.books.length).toBe(1);
    expect(component.books[0].title).toBe('Le Petit Prince');
  });

  it('should open the modal in create mode', () => {
    component.openCreateModal();
    expect(component.showModal).toBeTrue();
    expect(component.editMode).toBeFalse();
    expect(component.bookForm.get('quantity')?.value).toBe(1);
  });

  it('should open the modal in edit mode with pre-filled values', () => {
    component.openEditModal(mockBooks[0]);
    expect(component.showModal).toBeTrue();
    expect(component.editMode).toBeTrue();
    expect(component.bookForm.get('title')?.value).toBe('Le Petit Prince');
    expect(component.coverPreview).toContain('http://localhost:8081');
  });

  it('should display an API error message in the form', () => {
    spyOn(TestBed.inject(BookService), 'createBook').and.returnValue(
      throwError(() => ({ error: { message: 'Un livre existe déjà avec cet ISBN' } }))
    );
    component.openCreateModal();
    component.bookForm.patchValue({
      title: 'Doublon', author: 'X', category: 'ROMAN', quantity: 1
    });
    component.onSubmit();
    expect(component.formError).toBe('Un livre existe déjà avec cet ISBN');
  });

  it('should reject an invalid form without calling the service', () => {
    const service = TestBed.inject(BookService);
    spyOn(service, 'createBook');
    component.openCreateModal();
    component.bookForm.patchValue({ title: '', author: '', category: 'ROMAN', quantity: 1 });
    component.onSubmit();
    expect(service.createBook).not.toHaveBeenCalled();
  });
});