package com.libraryload.test.library.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record LoanResponse(
    Long id,
    Long bookId,
    String bookTitle,
    String borrowerName,
    String borrowerEmail,
    LocalDate loanDate,
    LocalDate dueDate,
    LocalDate returnDate,
    LocalDateTime reminderSentAt,
    LocalDateTime overdueNoticeSentAt,
    boolean isLate
) {}
