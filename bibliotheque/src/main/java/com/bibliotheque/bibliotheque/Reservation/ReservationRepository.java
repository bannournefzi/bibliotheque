package com.bibliotheque.bibliotheque.Reservation;



import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByUserIdOrderByReservationDateDesc(Long userId);

    List<Reservation> findByStatus(ReservationStatus status);

    List<Reservation> findByBookIdAndStatusInOrderByReservationDateAsc(
            Long bookId, List<ReservationStatus> statuses);

    boolean existsByUserIdAndBookIdAndStatusIn(
            Long userId, Long bookId, List<ReservationStatus> statuses);

    long countByUserIdAndStatusIn(Long userId, List<ReservationStatus> statuses);

    List<Reservation> findByStatusAndExpirationDateBefore(
            ReservationStatus status, LocalDateTime now);
}
