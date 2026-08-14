package com.libraryload.test.library.service;

import com.libraryload.test.library.domain.Book;
import com.libraryload.test.library.domain.Reservation;
import com.libraryload.test.library.domain.Status;
import com.libraryload.test.library.domain.StatusReservation;
import com.libraryload.test.library.dto.ReservationCreateRequest;
import com.libraryload.test.library.dto.ReservationResponse;
import com.libraryload.test.library.exception.ResourceNotFoundException;
import com.libraryload.test.library.repository.BookRepository;
import com.libraryload.test.library.repository.ReservationRepository;
import com.libraryload.test.library.repository.StatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final StatusRepository statusRepository;

    @Transactional
    public ReservationResponse createReservation(ReservationCreateRequest request) {
        Book book = bookRepository.findById(request.bookId())
                .orElseThrow(() -> new ResourceNotFoundException("Libro no encontrado con ID " + request.bookId()));

        Status pendienteStatus = statusRepository.findByCode(StatusReservation.PENDIENTE.name())
                .orElseThrow(() -> new ResourceNotFoundException("Estado PENDIENTE no encontrado"));

        Reservation reservation = new Reservation();
        reservation.setBook(book);
        reservation.setWaitingEmail(request.waitingEmail());
        reservation.setRequestDate(LocalDateTime.now());
        reservation.setStatus(pendienteStatus);

        Reservation saved = reservationRepository.save(reservation);
        return toResponse(saved);
    }

    public List<ReservationResponse> getReservationsForUser(String waitingEmail) {
        return reservationRepository.findByWaitingEmailOrderByRequestDateDesc(waitingEmail).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void cancelReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reserva no encontrada con ID " + id));

        Status canceladoStatus = statusRepository.findByCode(StatusReservation.CANCELADO.name())
                .orElseThrow(() -> new ResourceNotFoundException("Estado CANCELADO no encontrado"));

        reservation.setStatus(canceladoStatus);
        reservationRepository.save(reservation);
    }

    private ReservationResponse toResponse(Reservation reservation) {
        return new ReservationResponse(
                reservation.getId(),
                reservation.getBook().getId(),
                reservation.getBook().getTitle(),
                reservation.getWaitingEmail(),
                reservation.getRequestDate(),
                reservation.getStatus().getCode(),
                reservation.getStatus().getName()
        );
    }
}
