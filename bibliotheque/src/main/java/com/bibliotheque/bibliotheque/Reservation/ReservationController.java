package com.bibliotheque.bibliotheque.Reservation;




import com.bibliotheque.bibliotheque.Auth.entity.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<ReservationDtos.ReservationResponse> create(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody ReservationDtos.CreateReservationRequest request) {
        ReservationDtos.ReservationResponse response = reservationService.createReservation(currentUser.getId(), request.getBookId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<List<ReservationDtos.ReservationResponse>> myReservations(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(reservationService.getReservationsForUser(currentUser.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long id) {
        reservationService.cancelReservation(id, currentUser.getId());
        return ResponseEntity.noContent().build();
    }
}
