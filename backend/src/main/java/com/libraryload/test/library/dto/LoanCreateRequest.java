package com.libraryload.test.library.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LoanCreateRequest(
    @NotNull Long bookId,
    @NotBlank String borrowerName,
    @NotBlank @Email String borrowerEmail
) {}
