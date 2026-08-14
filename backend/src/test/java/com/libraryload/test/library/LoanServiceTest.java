package com.libraryload.test.library;

import com.libraryload.test.library.domain.*;
import com.libraryload.test.library.dto.LoanCreateRequest;
import com.libraryload.test.library.dto.LoanResponse;
import com.libraryload.test.library.exception.UserBlockedException;
import com.libraryload.test.library.repository.*;
import com.libraryload.test.library.service.LoanService;
import com.libraryload.test.library.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    @Mock
    private LoanRepository loanRepository;

    @Mock
    private BookRepository bookRepository;

    @Mock
    private AppUserRepository userRepository;

    @Mock
    private StatusRepository statusRepository;

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private NotificationService notificationService;

    private LoanService loanService;

    @BeforeEach
    void setUp() {
        loanService = new LoanService(
                loanRepository,
                bookRepository,
                userRepository,
                statusRepository,
                reservationRepository,
                notificationService
        );
    }

    @Test
    void createLoan_WhenUserIsBlocked_ShouldThrowUserBlockedException() {
        LoanCreateRequest request = new LoanCreateRequest(1L, "Juan Perez", "juan@correo.com");

        AppUser blockedUser = new AppUser();
        blockedUser.setEmail("juan@correo.com");
        blockedUser.setBlocked(true);
        blockedUser.setBlockedUntil(LocalDateTime.now().plusDays(5));

        when(userRepository.findByEmail("juan@correo.com")).thenReturn(Optional.of(blockedUser));

        UserBlockedException exception = assertThrows(
                UserBlockedException.class,
                () -> loanService.createLoan(request)
        );

        assertTrue(exception.getMessage().contains("juan@correo.com"));
        verify(loanRepository, never()).save(any());
    }

    @Test
    void createLoan_Success_ShouldCreateLoanAndSendConfirmation() {
        LoanCreateRequest request = new LoanCreateRequest(1L, "Maria Lopez", "maria@correo.com");

        Status disponibleStatus = new Status();
        disponibleStatus.setCode("DISPONIBLE");

        Status prestadoStatus = new Status();
        prestadoStatus.setCode("PRESTADO");

        Book book = new Book();
        book.setId(1L);
        book.setTitle("Refactoring");
        book.setStatus(disponibleStatus);

        Loan savedLoan = new Loan();
        savedLoan.setId(100L);
        savedLoan.setBook(book);
        savedLoan.setBorrowerName("Maria Lopez");
        savedLoan.setBorrowerEmail("maria@correo.com");
        savedLoan.setLoanDate(LocalDate.now());
        savedLoan.setDueDate(LocalDate.now().plusDays(14));

        when(userRepository.findByEmail("maria@correo.com")).thenReturn(Optional.empty());
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(statusRepository.findByCode("PRESTADO")).thenReturn(Optional.of(prestadoStatus));
        when(loanRepository.save(any(Loan.class))).thenReturn(savedLoan);

        LoanResponse response = loanService.createLoan(request);

        assertNotNull(response);
        assertEquals(100L, response.id());
        assertEquals("Refactoring", response.bookTitle());
        verify(notificationService).sendLoanConfirmation(savedLoan);
    }

    @Test
    void returnBook_With3LateReturns_ShouldBlockUserAndSendNotice() {
        Book book = new Book();
        book.setId(1L);
        book.setTitle("Design Patterns");

        Loan loan = new Loan();
        loan.setId(50L);
        loan.setBook(book);
        loan.setBorrowerEmail("pedro@correo.com");
        loan.setDueDate(LocalDate.now().minusDays(5));

        AppUser user = new AppUser();
        user.setEmail("pedro@correo.com");
        user.setLateReturnsCount(2);

        Status disponibleStatus = new Status();
        disponibleStatus.setCode("DISPONIBLE");

        when(loanRepository.findById(50L)).thenReturn(Optional.of(loan));
        when(userRepository.findByEmail("pedro@correo.com")).thenReturn(Optional.of(user));
        when(loanRepository.countLateReturnsInLast90Days(eq("pedro@correo.com"), any(LocalDate.class))).thenReturn(2L);
        when(reservationRepository.findByBookIdAndStatusCodeOrderByRequestDateAsc(eq(1L), anyString())).thenReturn(Collections.emptyList());
        when(statusRepository.findByCode("DISPONIBLE")).thenReturn(Optional.of(disponibleStatus));
        when(loanRepository.save(any(Loan.class))).thenReturn(loan);

        LoanResponse response = loanService.returnBook(50L);

        assertTrue(response.isLate());
        assertTrue(user.isBlocked());
        assertNotNull(user.getBlockedUntil());
        assertEquals(3, user.getLateReturnsCount());

        verify(userRepository).save(user);
        verify(notificationService).sendUserBlockedNotice(user);
    }
}
