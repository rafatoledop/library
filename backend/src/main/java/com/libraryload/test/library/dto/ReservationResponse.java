package com.libraryload.test.library.dto;

import java.time.LocalDateTime;

public record ReservationResponse(
    Long id,
    Long bookId,
    String bookTitle,
    String waitingEmail,
    LocalDateTime requestDate,
    String statusCode,
    String statusName
) {}
