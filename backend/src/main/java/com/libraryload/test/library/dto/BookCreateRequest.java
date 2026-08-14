package com.libraryload.test.library.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookCreateRequest(
    @NotBlank String title,
    @NotBlank String author,
    @NotBlank String isbn,
    @NotNull Integer publicationYear,
    String coverUrl,
    String subjects
) {}
