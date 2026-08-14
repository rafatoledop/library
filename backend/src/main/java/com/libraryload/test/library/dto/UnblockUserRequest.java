package com.libraryload.test.library.dto;

import jakarta.validation.constraints.NotBlank;

public record UnblockUserRequest(
    @NotBlank String adminEmail,
    String reason
) {}
