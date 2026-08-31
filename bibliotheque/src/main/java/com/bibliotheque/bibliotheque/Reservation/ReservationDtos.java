package com.bibliotheque.bibliotheque.Reservation;


import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


import java.time.LocalDateTime;

public class ReservationDtos {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateReservationRequest {

        @NotNull(message = "L'identifiant du livre est obligatoire")
        private Long bookId;

        @NotNull(message = "La date de réservation est obligatoire")
        private LocalDateTime reservationDate;

        private LocalDateTime pickupDate;

        private String notes;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateReservationStatusRequest {
        @NotNull(message = "Le statut est obligatoire")
        private ReservationStatus status;
        private String notes;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReservationResponse {
        private Long id;

        // Infos utilisateur
        private Long userId;
        private String userFirstname;
        private String userLastname;
        private String userEmail;

        // Infos livre
        private Long bookId;
        private String bookTitle;
        private String bookAuthor;
        private String bookCoverImageUrl;

        private ReservationStatus status;
        private LocalDateTime reservationDate;
        private LocalDateTime pickupReadyDate;
        private LocalDateTime expirationDate;
        private LocalDateTime returnDueDate;
        private LocalDateTime returnedDate;
        private String notes;
    }
}
