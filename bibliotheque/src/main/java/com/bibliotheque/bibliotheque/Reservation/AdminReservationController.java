package com.bibliotheque.bibliotheque.Reservation;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reservations")
@RequiredArgsConstructor
public class AdminReservationController {

    private final ReservationService reservationService;

    @GetMapping
    public ResponseEntity<List<ReservationDtos.ReservationResponse>> getAll(
            @RequestParam(required = false) ReservationStatus status) {
        return ResponseEntity.ok(reservationService.getAllReservations(status));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ReservationDtos.ReservationResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ReservationDtos.UpdateReservationStatusRequest request) {
        return ResponseEntity.ok(
                reservationService.updateStatus(id, request.getStatus(), request.getNotes()));
    }
}
