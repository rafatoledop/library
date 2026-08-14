package com.libraryload.test.library.dto;

public record AdminStatsResponse(
        long totalBooks,
        long availableBooks,
        long borrowedBooks,
        long reservedBooks,
        long activeLoans,
        long pendingReservations,
        long blockedUsers
) {}
