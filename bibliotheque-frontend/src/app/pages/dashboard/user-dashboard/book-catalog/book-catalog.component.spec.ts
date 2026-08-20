import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { BookCatalogComponent } from './book-catalog.component';
import { BookService } from '../../../../services/book.service';
import { Book } from '../../../../models/book.model';

describe('BookCatalogComponent', () => {
  let component: BookCatalogComponent;
  let fixture: ComponentFixture<BookCatalogComponent>;

  const mockBooks: Book[] = [
    {
      id: 1,
      title: 'Le Petit Prince',
      author: 'Antoine de Saint-Exupery',
      isbn: '9782070612758',
      category: 'JEUNESSE',
      description: 'Un conte philosophique.',
      publicationYear: 1943,
      publisher: 'Gallimard',
      language: 'Français',
      pageCount: 96,
      quantity: 5,
      coverImageUrl: null,
      createdAt: '2026-01-01T10:00:00'
    },
    {
      id: 2,
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: null,
      category: 'SCIENCE_FICTION',
      description: null,
      publicationYear: 1965,
      publisher: null,
      language: null,
      pageCount: null,
      quantity: 0,
      coverImageUrl: null,
      createdAt: null
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [BookCatalogComponent],
      providers: [
        {
          provide: BookService,
          useValue: {
            getBooks: (search?: string, category?: string) => {
              const filtered = mockBooks.filter(book =>
                (!search || book.title.toLowerCase().includes(search.toLowerCase()))
                && (!category || book.category === category));
              return of(filtered);
            },
            getCoverUrl: () => ''
          }
        }
      ]
    });
    fixture = TestBed.createComponent(BookCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load books on init', () => {
    expect(component.books.length).toBe(2);
  });

  it('should debounce the search input', fakeAsync(() => {
    component.searchTerm = 'petit';
    component.onSearchChange();
    expect(component.books.length).toBe(2);
    tick(350);
    expect(component.books.length).toBe(1);
    expect(component.books[0].title).toBe('Le Petit Prince');
  }));

  it('should filter by category', () => {
    component.selectedCategory = 'SCIENCE_FICTION';
    component.onCategoryChange();
    expect(component.books.length).toBe(1);
    expect(component.books[0].title).toBe('Dune');
  });

  it('should open and close the detail modal', () => {
    component.openDetail(mockBooks[0]);
    expect(component.selectedBook).toBe(mockBooks[0]);
    component.closeDetail();
    expect(component.selectedBook).toBeNull();
  });

  it('should reset the filters', () => {
    component.searchTerm = 'petit';
    component.selectedCategory = 'JEUNESSE';
    component.clearFilters();
    expect(component.searchTerm).toBe('');
    expect(component.selectedCategory).toBe('');
    expect(component.books.length).toBe(2);
  });
});