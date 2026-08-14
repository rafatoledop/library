package com.libraryload.test.library;

import com.libraryload.test.library.domain.Book;
import com.libraryload.test.library.domain.Status;
import com.libraryload.test.library.dto.BookCreateRequest;
import com.libraryload.test.library.dto.BookResponse;
import com.libraryload.test.library.exception.DuplicateIsbnException;
import com.libraryload.test.library.repository.BookRepository;
import com.libraryload.test.library.repository.StatusRepository;
import com.libraryload.test.library.service.BookService;
import com.libraryload.test.library.service.OpenLibraryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @Mock
    private StatusRepository statusRepository;

    @Mock
    private OpenLibraryService openLibraryService;

    private BookService bookService;

    @BeforeEach
    void setUp() {
        bookService = new BookService(bookRepository, statusRepository, openLibraryService);
    }

    @Test
    void createBook_WhenIsbnAlreadyExists_ShouldThrowDuplicateIsbnException() {
        BookCreateRequest request = new BookCreateRequest(
                "Clean Code",
                "Robert Martin",
                "9780132350884",
                2008,
                null,
                null
        );

        when(bookRepository.existsByIsbn("9780132350884")).thenReturn(true);

        DuplicateIsbnException exception = assertThrows(
                DuplicateIsbnException.class,
                () -> bookService.createBook(request)
        );

        assertTrue(exception.getMessage().contains("9780132350884"));
        verify(bookRepository, never()).save(any());
    }

    @Test
    void createBook_Success_ShouldSaveAndReturnBookResponse() {
        BookCreateRequest request = new BookCreateRequest(
                "Clean Code",
                "Robert Martin",
                "9780132350884",
                2008,
                "https://example.com/cover.jpg",
                "Software Engineering"
        );

        Status disponibleStatus = new Status();
        disponibleStatus.setCode("DISPONIBLE");
        disponibleStatus.setName("Disponible para préstamo");

        Book savedBook = new Book();
        savedBook.setId(1L);
        savedBook.setTitle("Clean Code");
        savedBook.setAuthor("Robert Martin");
        savedBook.setIsbn("9780132350884");
        savedBook.setPublicationYear(2008);
        savedBook.setStatus(disponibleStatus);
        savedBook.setCoverUrl("https://example.com/cover.jpg");
        savedBook.setSubjects("Software Engineering");

        when(bookRepository.existsByIsbn("9780132350884")).thenReturn(false);
        when(statusRepository.findByCode("DISPONIBLE")).thenReturn(Optional.of(disponibleStatus));
        when(bookRepository.save(any(Book.class))).thenReturn(savedBook);

        BookResponse response = bookService.createBook(request);

        assertNotNull(response);
        assertEquals(1L, response.id());
        assertEquals("Clean Code", response.title());
        assertEquals("DISPONIBLE", response.statusCode());
        verify(bookRepository).save(any(Book.class));
    }

    @Test
    void deleteBook_WhenBookIsNotDisponible_ShouldThrowIllegalStateException() {
        Status prestadoStatus = new Status();
        prestadoStatus.setCode("PRESTADO");

        Book book = new Book();
        book.setId(1L);
        book.setStatus(prestadoStatus);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));

        assertThrows(IllegalStateException.class, () -> bookService.deleteBook(1L));
        verify(bookRepository, never()).delete(any());
    }
}
