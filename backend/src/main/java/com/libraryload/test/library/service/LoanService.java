package com.libraryload.test.library.service;

import com.libraryload.test.library.domain.*;
import com.libraryload.test.library.dto.LoanCreateRequest;
import com.libraryload.test.library.dto.LoanResponse;
import com.libraryload.test.library.exception.BookNotAvailableException;
import com.libraryload.test.library.exception.ResourceNotFoundException;
import com.libraryload.test.library.exception.UserBlockedException;
import com.libraryload.test.library.repository.AppUserRepository;
import com.libraryload.test.library.repository.BookRepository;
import com.libraryload.test.library.repository.LoanRepository;
import com.libraryload.test.library.repository.ReservationRepository;
import com.libraryload.test.library.repository.StatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LoanService {

    private final LoanRepository loanRepository;
    private final BookRepository bookRepository;
    private final AppUserRepository userRepository;
    private final StatusRepository statusRepository;
    private final ReservationRepository reservationRepository;
    private final NotificationService notificationService;

    @Transactional
    public LoanResponse createLoan(LoanCreateRequest request) {
        Optional<AppUser> userOpt = userRepository.findByEmail(request.borrowerEmail());
        if (userOpt.isPresent()) {
            AppUser user = userOpt.get();
            if (user.isBlocked() || (user.getBlockedUntil() != null && user.getBlockedUntil().isAfter(LocalDateTime.now()))) {
                throw new UserBlockedException("El usuario " + request.borrowerEmail() + " está bloqueado para solicitar nuevos préstamos");
            }
        }

        Book book = bookRepository.findById(request.bookId())
                .orElseThrow(() -> new ResourceNotFoundException("Libro no encontrado con ID " + request.bookId()));

        boolean isAvailable = StatusBook.DISPONIBLE.name().equals(book.getStatus().getCode());
        boolean isReservedForUser = false;
        Reservation activeReservation = null;

        if (StatusBook.RESERVADO.name().equals(book.getStatus().getCode())) {
            List<Reservation> userReservations = reservationRepository.findByBookIdAndStatusCodeOrderByRequestDateAsc(
                    book.getId(), StatusReservation.NOTIFICADO.name()
            );
            if (userReservations.isEmpty()) {
                userReservations = reservationRepository.findByBookIdAndStatusCodeOrderByRequestDateAsc(
                        book.getId(), StatusReservation.PENDIENTE.name()
                );
            }
            if (!userReservations.isEmpty() && userReservations.getFirst().getWaitingEmail().equalsIgnoreCase(request.borrowerEmail())) {
                isReservedForUser = true;
                activeReservation = userReservations.getFirst();
            }
        }

        if (!isAvailable && !isReservedForUser) {
            throw new BookNotAvailableException("El libro '" + book.getTitle() + "' no se encuentra disponible para préstamo");
        }

        Status prestadoStatus = statusRepository.findByCode(StatusBook.PRESTADO.name())
                .orElseThrow(() -> new ResourceNotFoundException("Estado PRESTADO no encontrado"));

        LocalDate today = LocalDate.now();
        LocalDate dueDate = today.plusDays(14);

        Loan loan = new Loan();
        loan.setBook(book);
        loan.setBorrowerName(request.borrowerName());
        loan.setBorrowerEmail(request.borrowerEmail());
        loan.setLoanDate(today);
        loan.setDueDate(dueDate);

        book.setStatus(prestadoStatus);
        bookRepository.save(book);

        if (activeReservation != null) {
            Status cumplidoStatus = statusRepository.findByCode(StatusReservation.CUMPLIDO.name())
                    .orElseThrow(() -> new ResourceNotFoundException("Estado CUMPLIDO no encontrado"));
            activeReservation.setStatus(cumplidoStatus);
            reservationRepository.save(activeReservation);
        }

        Loan saved = loanRepository.save(loan);
        notificationService.sendLoanConfirmation(saved);

        return toResponse(saved);
    }

    @Transactional
    public LoanResponse returnBook(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Préstamo no encontrado con ID " + loanId));

        if (loan.getReturnDate() != null) {
            throw new IllegalStateException("El préstamo ya fue devuelto previamente");
        }

        LocalDate today = LocalDate.now();
        loan.setReturnDate(today);

        boolean isLate = today.isAfter(loan.getDueDate());
        loan.setLate(isLate);

        if (isLate) {
            Optional<AppUser> userOpt = userRepository.findByEmail(loan.getBorrowerEmail());
            if (userOpt.isPresent()) {
                AppUser user = userOpt.get();
                user.setLateReturnsCount(user.getLateReturnsCount() + 1);

                long lateInLast90Days = loanRepository.countLateReturnsInLast90Days(user.getEmail(), today.minusDays(90)) + 1;
                if (lateInLast90Days >= 3) {
                    user.setBlocked(true);
                    user.setBlockedUntil(LocalDateTime.now().plusDays(7));
                    userRepository.save(user);
                    notificationService.sendUserBlockedNotice(user);
                } else {
                    userRepository.save(user);
                }
            }
        }

        List<Reservation> pendingReservations = reservationRepository.findByBookIdAndStatusCodeOrderByRequestDateAsc(loan.getBook().getId(), StatusReservation.PENDIENTE.name());
        if (!pendingReservations.isEmpty()) {
            Reservation firstReservation = pendingReservations.getFirst();
            Status reservadoStatus = statusRepository.findByCode(StatusBook.RESERVADO.name())
                    .orElseThrow(() -> new ResourceNotFoundException("Estado RESERVADO no encontrado"));
            Status notificadoStatus = statusRepository.findByCode(StatusReservation.NOTIFICADO.name())
                    .orElseThrow(() -> new ResourceNotFoundException("Estado NOTIFICADO no encontrado"));

            loan.getBook().setStatus(reservadoStatus);
            firstReservation.setStatus(notificadoStatus);
            reservationRepository.save(firstReservation);

            notificationService.sendReservationAvailableNotice(firstReservation);
        } else {
            Status disponibleStatus = statusRepository.findByCode(StatusBook.DISPONIBLE.name())
                    .orElseThrow(() -> new ResourceNotFoundException("Estado DISPONIBLE no encontrado"));
            loan.getBook().setStatus(disponibleStatus);
        }

        bookRepository.save(loan.getBook());
        Loan saved = loanRepository.save(loan);
        return toResponse(saved);
    }

    public List<LoanResponse> getLoansForUser(String borrowerEmail) {
        return loanRepository.findByBorrowerEmail(borrowerEmail).stream()
                .map(this::toResponse)
                .toList();
    }

    private LoanResponse toResponse(Loan loan) {
        return new LoanResponse(
                loan.getId(),
                loan.getBook().getId(),
                loan.getBook().getTitle(),
                loan.getBorrowerName(),
                loan.getBorrowerEmail(),
                loan.getLoanDate(),
                loan.getDueDate(),
                loan.getReturnDate(),
                loan.getReminderSentAt(),
                loan.getOverdueNoticeSentAt(),
                loan.isLate()
        );
    }
}
