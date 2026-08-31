import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, CreateBookRequest, UpdateBookRequest } from '../models/book.model';


@Injectable({
  providedIn: 'root'
})
export class BookService {

  private readonly apiUrl = 'http://localhost:8081/api';
  private readonly baseUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  getBooks(search?: string, category?: string): Observable<Book[]> {
    let params = '';
    if (search && search.trim()) {
      params += `search=${encodeURIComponent(search.trim())}`;
    }
    if (category) {
      params += (params ? '&' : '') + `category=${encodeURIComponent(category)}`;
    }
    return this.http.get<Book[]>(`${this.apiUrl}/books${params ? '?' + params : ''}`);
  }

  getBookById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/books/${id}`);
  }

  createBook(request: CreateBookRequest, cover: File | null): Observable<Book> {
    const formData = this.buildFormData(request, cover);
    return this.http.post<Book>(`${this.apiUrl}/admin/books`, formData);
  }

  updateBook(id: number, request: UpdateBookRequest, cover: File | null): Observable<Book> {
    const formData = this.buildFormData(request, cover);
    return this.http.put<Book>(`${this.apiUrl}/admin/books/${id}`, formData);
  }

  deleteBook(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/books/${id}`);
  }

  // L'API renvoie un chemin relatif (/uploads/books/...) — on le résout
  // vers le backend pour l'affichage dans <img>.
  getCoverUrl(book: Book): string {
    return book.coverImageUrl ? `${this.baseUrl}${book.coverImageUrl}` : '';
  }

  private buildFormData(request: CreateBookRequest | UpdateBookRequest, cover: File | null): FormData {
    const formData = new FormData();
    formData.append('book', new Blob([JSON.stringify(request)], { type: 'application/json' }));
    if (cover) {
      formData.append('cover', cover, cover.name);
    }
    return formData;
  }
}