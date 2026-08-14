package com.libraryload.test.library.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReservationCreateRequest(
    @NotNull Long bookId,
    @NotBlank @Email String waitingEmail
) {}
