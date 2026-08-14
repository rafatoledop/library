package com.libraryload.test.library.dto;

public record ExternalBookDto(
        String title,
        String author,
        String isbn,
        String coverUrl,
        String subjects,
        Integer publishYear
) {}
