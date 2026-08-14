package com.libraryload.test.library.controller;

import com.libraryload.test.library.dto.ReservationCreateRequest;
import com.libraryload.test.library.dto.ReservationResponse;
import com.libraryload.test.library.service.ReservationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@Tag(name = "Reservas", description = "Gestión de reservas de libros")
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    @Operation(summary = "Crear una nueva reserva de libro")
    public ResponseEntity<ReservationResponse> createReservation(@Valid @RequestBody ReservationCreateRequest request) {
        ReservationResponse response = reservationService.createReservation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/mine")
    @Operation(summary = "Consultar las reservas de un usuario por su correo electrónico")
    public ResponseEntity<List<ReservationResponse>> getMyReservations(@RequestParam String email) {
        return ResponseEntity.ok(reservationService.getReservationsForUser(email));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancelar una reserva por ID")
    public ResponseEntity<Void> cancelReservation(@PathVariable Long id) {
        reservationService.cancelReservation(id);
        return ResponseEntity.noContent().build();
    }
}
