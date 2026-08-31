export type ReservationStatus =
  | 'EN_ATTENTE'
  | 'PRETE_A_RECUPERER'
  | 'RECUPEREE'
  | 'RETOURNEE'
  | 'ANNULEE'
  | 'EXPIREE';

export interface Reservation {
  id: number;
  userId: number;
  userFirstname: string;
  userLastname: string;
  userEmail: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookCoverImageUrl: string | null;
  status: ReservationStatus;
  reservationDate: string;
  pickupReadyDate: string | null;
  expirationDate: string | null;
  returnDueDate: string | null;
  returnedDate: string | null;
  notes: string | null;
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  EN_ATTENTE: 'En liste d\'attente',
  PRETE_A_RECUPERER: 'Prête à récupérer',
  RECUPEREE: 'Empruntée',
  RETOURNEE: 'Retournée',
  ANNULEE: 'Annulée',
  EXPIREE: 'Expirée',
};