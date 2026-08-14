package com.libraryload.test.library.repository;

import com.libraryload.test.library.domain.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByBookIdAndStatusCodeOrderByRequestDateAsc(Long bookId, String statusCode);
    List<Reservation> findByWaitingEmailOrderByRequestDateDesc(String waitingEmail);
    long countByStatusCode(String statusCode);
}
