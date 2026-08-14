package com.libraryload.test.library.dto;

public record BookResponse(
    Long id,
    String title,
    String author,
    String isbn,
    Integer publicationYear,
    String statusCode,
    String statusName,
    String coverUrl,
    String subjects
) {}
