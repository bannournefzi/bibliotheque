import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation, ReservationStatus } from '../models/Reservation.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  private readonly apiUrl = 'http://localhost:8081/api';

  constructor(private http: HttpClient) {}

  reserveBook(bookId: number): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.apiUrl}/reservations`, { bookId });
  }

  getMyReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations/me`);
  }

  cancelReservation(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/reservations/${id}`);
  }

  // --- Admin ---

  getAllReservations(status?: ReservationStatus): Observable<Reservation[]> {
    const url = status
      ? `${this.apiUrl}/admin/reservations?status=${status}`
      : `${this.apiUrl}/admin/reservations`;
    return this.http.get<Reservation[]>(url);
  }

  updateReservationStatus(id: number, status: ReservationStatus, notes?: string): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/admin/reservations/${id}/status`, { status, notes });
  }
}