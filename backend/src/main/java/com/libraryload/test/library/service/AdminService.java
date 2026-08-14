package com.libraryload.test.library.service;

import com.libraryload.test.library.domain.AppUser;
import com.libraryload.test.library.domain.StatusBook;
import com.libraryload.test.library.domain.StatusReservation;
import com.libraryload.test.library.domain.UserBlockHistory;
import com.libraryload.test.library.dto.AdminStatsResponse;
import com.libraryload.test.library.dto.UnblockUserRequest;
import com.libraryload.test.library.exception.ResourceNotFoundException;
import com.libraryload.test.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;
    private final AppUserRepository userRepository;
    private final UserBlockHistoryRepository blockHistoryRepository;

    public AdminStatsResponse getStats() {
        long totalBooks = bookRepository.count();
        long availableBooks = bookRepository.countByStatusCode(StatusBook.DISPONIBLE.name());
        long borrowedBooks = bookRepository.countByStatusCode(StatusBook.PRESTADO.name());
        long reservedBooks = bookRepository.countByStatusCode(StatusBook.RESERVADO.name());
        long activeLoans = loanRepository.countByReturnDateIsNull();
        long pendingReservations = reservationRepository.countByStatusCode(StatusReservation.PENDIENTE.name());
        long blockedUsers = userRepository.countByBlocked(true);

        return new AdminStatsResponse(
                totalBooks,
                availableBooks,
                borrowedBooks,
                reservedBooks,
                activeLoans,
                pendingReservations,
                blockedUsers
        );
    }

    @Transactional
    public void unblockUser(Long userId, UnblockUserRequest request) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con ID " + userId));

        user.setBlocked(false);
        user.setBlockedUntil(null);
        user.setLateReturnsCount(0);
        userRepository.save(user);

        UserBlockHistory history = new UserBlockHistory();
        history.setUser(user);
        history.setAdminEmail(request.adminEmail());
        history.setAction("UNBLOCK");
        history.setReason(request.reason() != null ? request.reason() : "Desbloqueo manual por Administrador");
        history.setChangeDate(LocalDateTime.now());

        blockHistoryRepository.save(history);
    }
}
