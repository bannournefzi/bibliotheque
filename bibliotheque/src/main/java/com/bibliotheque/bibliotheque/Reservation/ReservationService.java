package com.bibliotheque.bibliotheque.Reservation;




import com.bibliotheque.bibliotheque.Auth.entity.Book;
import com.bibliotheque.bibliotheque.Auth.entity.User;
import com.bibliotheque.bibliotheque.Auth.repository.BookRepository;
import com.bibliotheque.bibliotheque.Auth.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {

    // ---- Règles métier configurables ----
    private static final int MAX_ACTIVE_RESERVATIONS_PER_USER = 3;
    private static final long PICKUP_DELAY_DAYS_WHEN_AVAILABLE = 3;   // délai pour venir chercher un livre dispo
    private static final long WAITLIST_EXPIRATION_DAYS = 7;           // délai max en liste d'attente
    private static final long LOAN_DURATION_DAYS = 14;                // durée d'emprunt après récupération

    private static final List<ReservationStatus> ACTIVE_STATUSES =
            List.of(ReservationStatus.EN_ATTENTE, ReservationStatus.PRETE_A_RECUPERER);

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReservationDtos.ReservationResponse createReservation(Long userId, Long bookId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Livre introuvable"));

        if (reservationRepository.existsByUserIdAndBookIdAndStatusIn(userId, bookId, ACTIVE_STATUSES)) {
            throw new IllegalStateException("Vous avez déjà une réservation active pour ce livre");
        }

        long activeCount = reservationRepository.countByUserIdAndStatusIn(userId, ACTIVE_STATUSES);
        if (activeCount >= MAX_ACTIVE_RESERVATIONS_PER_USER) {
            throw new IllegalStateException(
                    "Vous avez atteint la limite de " + MAX_ACTIVE_RESERVATIONS_PER_USER + " réservations actives");
        }

        Reservation reservation = Reservation.builder()
                .user(user)
                .book(book)
                .build();

        if (book.getQuantity() != null && book.getQuantity() > 0) {
            // Exemplaire disponible immédiatement
            book.setQuantity(book.getQuantity() - 1);
            bookRepository.save(book);

            reservation.setStatus(ReservationStatus.PRETE_A_RECUPERER);
            reservation.setPickupReadyDate(LocalDateTime.now());
            reservation.setExpirationDate(LocalDateTime.now().plusDays(PICKUP_DELAY_DAYS_WHEN_AVAILABLE));
        } else {
            // Liste d'attente
            reservation.setStatus(ReservationStatus.EN_ATTENTE);
            reservation.setExpirationDate(LocalDateTime.now().plusDays(WAITLIST_EXPIRATION_DAYS));
        }

        Reservation saved = reservationRepository.save(reservation);
        return toResponse(saved);
    }

    public List<ReservationDtos.ReservationResponse> getReservationsForUser(Long userId) {
        return reservationRepository.findByUserIdOrderByReservationDateDesc(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<ReservationDtos.ReservationResponse> getAllReservations(ReservationStatus statusFilter) {
        List<Reservation> reservations = statusFilter != null
                ? reservationRepository.findByStatus(statusFilter)
                : reservationRepository.findAll();
        return reservations.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void cancelReservation(Long reservationId, Long userId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("Réservation introuvable"));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new SecurityException("Vous ne pouvez pas annuler la réservation d'un autre utilisateur");
        }
        if (!ACTIVE_STATUSES.contains(reservation.getStatus())) {
            throw new IllegalStateException("Cette réservation ne peut plus être annulée");
        }

        releaseCopyIfHeld(reservation);
        reservation.setStatus(ReservationStatus.ANNULEE);
        reservationRepository.save(reservation);

        promoteNextInWaitlist(reservation.getBook().getId());
    }

    @Transactional
    public ReservationDtos.ReservationResponse updateStatus(Long reservationId, ReservationStatus newStatus, String notes) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("Réservation introuvable"));

        ReservationStatus previousStatus = reservation.getStatus();
        reservation.setStatus(newStatus);
        if (notes != null) reservation.setNotes(notes);

        if (newStatus == ReservationStatus.RECUPEREE) {
            reservation.setReturnDueDate(LocalDateTime.now().plusDays(LOAN_DURATION_DAYS));
        }

        if (newStatus == ReservationStatus.RETOURNEE) {
            reservation.setReturnedDate(LocalDateTime.now());
            Book book = reservation.getBook();
            book.setQuantity((book.getQuantity() == null ? 0 : book.getQuantity()) + 1);
            bookRepository.save(book);
            reservationRepository.save(reservation);
            promoteNextInWaitlist(book.getId());
            return toResponse(reservation);
        }

        if (newStatus == ReservationStatus.ANNULEE && ACTIVE_STATUSES.contains(previousStatus)) {
            releaseCopyIfHeld(reservation);
            reservationRepository.save(reservation);
            promoteNextInWaitlist(reservation.getBook().getId());
            return toResponse(reservation);
        }

        return toResponse(reservationRepository.save(reservation));
    }

    /** Tâche planifiée : fait expirer les réservations PRETE_A_RECUPERER non retirées à temps. */
    @Scheduled(fixedRate = 60 * 60 * 1000) // toutes les heures
    @Transactional
    public void checkAndExpireReservations() {
        List<Reservation> toExpire = reservationRepository.findByStatusAndExpirationDateBefore(
                ReservationStatus.PRETE_A_RECUPERER, LocalDateTime.now());

        for (Reservation reservation : toExpire) {
            releaseCopyIfHeld(reservation);
            reservation.setStatus(ReservationStatus.EXPIREE);
            reservationRepository.save(reservation);
            promoteNextInWaitlist(reservation.getBook().getId());
        }

        // Les réservations EN_ATTENTE trop anciennes expirent aussi (pas d'exemplaire à libérer)
        List<Reservation> expiredWaitlist = reservationRepository.findByStatusAndExpirationDateBefore(
                ReservationStatus.EN_ATTENTE, LocalDateTime.now());
        for (Reservation reservation : expiredWaitlist) {
            reservation.setStatus(ReservationStatus.EXPIREE);
            reservationRepository.save(reservation);
        }
    }

    private void releaseCopyIfHeld(Reservation reservation) {
        if (reservation.getStatus() == ReservationStatus.PRETE_A_RECUPERER) {
            Book book = reservation.getBook();
            book.setQuantity((book.getQuantity() == null ? 0 : book.getQuantity()) + 1);
            bookRepository.save(book);
        }
    }

    private void promoteNextInWaitlist(Long bookId) {
        List<Reservation> waiting = reservationRepository
                .findByBookIdAndStatusInOrderByReservationDateAsc(bookId, List.of(ReservationStatus.EN_ATTENTE));

        if (waiting.isEmpty()) return;

        Book book = bookRepository.findById(bookId).orElse(null);
        if (book == null || book.getQuantity() == null || book.getQuantity() <= 0) return;

        Reservation next = waiting.get(0);
        book.setQuantity(book.getQuantity() - 1);
        bookRepository.save(book);

        next.setStatus(ReservationStatus.PRETE_A_RECUPERER);
        next.setPickupReadyDate(LocalDateTime.now());
        next.setExpirationDate(LocalDateTime.now().plusDays(PICKUP_DELAY_DAYS_WHEN_AVAILABLE));
        reservationRepository.save(next);

    }

    private ReservationDtos.ReservationResponse toResponse(Reservation r) {
        return ReservationDtos.ReservationResponse.builder()
                .id(r.getId())
                .userId(r.getUser().getId())
                .userFirstname(r.getUser().getFirstname())
                .userLastname(r.getUser().getLastname())
                .userEmail(r.getUser().getEmail())
                .bookId(r.getBook().getId())
                .bookTitle(r.getBook().getTitle())
                .bookAuthor(r.getBook().getAuthor())
                .bookCoverImageUrl(r.getBook().getCoverImageUrl())
                .status(r.getStatus())
                .reservationDate(r.getReservationDate())
                .pickupReadyDate(r.getPickupReadyDate())
                .expirationDate(r.getExpirationDate())
                .returnDueDate(r.getReturnDueDate())
                .returnedDate(r.getReturnedDate())
                .notes(r.getNotes())
                .build();
    }
}
