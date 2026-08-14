package com.libraryload.test.library.service;

import com.libraryload.test.library.domain.Book;
import com.libraryload.test.library.domain.Status;
import com.libraryload.test.library.domain.StatusBook;
import com.libraryload.test.library.dto.BookCreateRequest;
import com.libraryload.test.library.dto.BookResponse;
import com.libraryload.test.library.dto.ExternalBookDto;
import com.libraryload.test.library.exception.DuplicateIsbnException;
import com.libraryload.test.library.exception.ExternalBookLookupException;
import com.libraryload.test.library.exception.ResourceNotFoundException;
import com.libraryload.test.library.repository.BookRepository;
import com.libraryload.test.library.repository.StatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final StatusRepository statusRepository;
    private final OpenLibraryService openLibraryService;

    public List<BookResponse> getAllBooks() {
        return bookRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public ExternalBookDto lookupByIsbn(String isbn) {
        return openLibraryService.lookupByIsbn(isbn)
                .orElseThrow(() -> new ExternalBookLookupException("No se encontró información para el ISBN " + isbn + " en Open Library"));
    }

    @Transactional
    public BookResponse createBook(BookCreateRequest request) {
        if (bookRepository.existsByIsbn(request.isbn())) {
            throw new DuplicateIsbnException("El ISBN " + request.isbn() + " ya está registrado en el sistema");
        }

        Status disponibleStatus = statusRepository.findByCode(StatusBook.DISPONIBLE.name())
                .orElseThrow(() -> new ResourceNotFoundException("Estado DISPONIBLE no configurado"));

        Book book = new Book();
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setIsbn(request.isbn());
        book.setPublicationYear(request.publicationYear());
        book.setStatus(disponibleStatus);

        if (request.coverUrl() == null || request.subjects() == null) {
            Optional<ExternalBookDto> externalData = openLibraryService.lookupByIsbn(request.isbn());
            externalData.ifPresent(ext -> {
                if (book.getCoverUrl() == null) book.setCoverUrl(ext.coverUrl());
                if (book.getSubjects() == null) book.setSubjects(ext.subjects());
            });
        } else {
            book.setCoverUrl(request.coverUrl());
            book.setSubjects(request.subjects());
        }

        Book saved = bookRepository.save(book);
        return toResponse(saved);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Libro no encontrado con ID " + id));

        if (!StatusBook.DISPONIBLE.name().equals(book.getStatus().getCode())) {
            throw new IllegalStateException("El libro solo puede ser eliminado si su estado es DISPONIBLE");
        }

        bookRepository.delete(book);
    }

    private BookResponse toResponse(Book book) {
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getPublicationYear(),
                book.getStatus().getCode(),
                book.getStatus().getName(),
                book.getCoverUrl(),
                book.getSubjects()
        );
    }
}
