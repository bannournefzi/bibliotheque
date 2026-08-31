import { Component, OnInit } from '@angular/core';

import { ReservationService } from '../services/ReservationService';
import { BookService } from '../services/book.service';

import {
  Reservation,
  RESERVATION_STATUS_LABELS,
  ReservationStatus
} from '../models/Reservation.model';

@Component({
  selector: 'app-my-reservations',
  templateUrl: './my-reservations-component.component.html',
  styleUrls: ['./my-reservations-component.component.scss']
})
export class MyReservationsComponent implements OnInit {

  reservations: Reservation[] = [];

  isLoading = true;

  errorMessage = '';

  cancellingId: number | null = null;

  confirmingCancelId: number | null = null;

  readonly statusLabels = RESERVATION_STATUS_LABELS;


  constructor(
  private reservationService: ReservationService,
  private bookService: BookService
) {}


  ngOnInit(): void {
    this.loadReservations();
  }

  coverUrl(url: string): string {
  return this.bookService.getCoverUrl({ coverImageUrl: url } as any);
}


  loadReservations(): void {

    this.isLoading = true;

    this.errorMessage = '';

    this.reservationService.getMyReservations().subscribe({

      next: (data) => {

        this.reservations = data;

        this.isLoading = false;

      },

      error: () => {

        this.errorMessage =
          'Impossible de charger vos réservations. Réessayez plus tard.';

        this.isLoading = false;

      }

    });

  }


  canCancel(reservation: Reservation): boolean {

    return (
      reservation.status === 'EN_ATTENTE' ||
      reservation.status === 'PRETE_A_RECUPERER'
    );

  }


  askCancelConfirmation(id: number): void {

    this.confirmingCancelId = id;

  }


  dismissCancelConfirmation(): void {

    this.confirmingCancelId = null;

  }


  confirmCancel(id: number): void {

    this.cancellingId = id;

    this.reservationService.cancelReservation(id).subscribe({

      next: () => {

        this.reservations = this.reservations.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'ANNULEE' as ReservationStatus
              }
            : r
        );

        this.cancellingId = null;

        this.confirmingCancelId = null;

      },

      error: () => {

        this.cancellingId = null;

        this.confirmingCancelId = null;

      }

    });

  }


  statusClass(status: ReservationStatus): string {

    const map: Record<ReservationStatus, string> = {

      EN_ATTENTE: 'badge--waiting',

      PRETE_A_RECUPERER: 'badge--ready',

      RECUPEREE: 'badge--active',

      RETOURNEE: 'badge--done',

      ANNULEE: 'badge--cancelled',

      EXPIREE: 'badge--cancelled'

    };

    return map[status];

  }

}