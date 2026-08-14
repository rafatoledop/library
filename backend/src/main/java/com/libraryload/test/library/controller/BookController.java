package com.libraryload.test.library.controller;

import com.libraryload.test.library.dto.BookCreateRequest;
import com.libraryload.test.library.dto.BookResponse;
import com.libraryload.test.library.dto.ExternalBookDto;
import com.libraryload.test.library.service.BookService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
@Tag(name = "Libros", description = "Gestión de catálogo de libros e integración con OpenLibrary")
public class BookController {

    private final BookService bookService;

    @GetMapping
    @Operation(summary = "Obtener el catálogo completo de libros")
    public ResponseEntity<List<BookResponse>> getAllBooks() {
        return ResponseEntity.ok(bookService.getAllBooks());
    }

    @GetMapping("/lookup/{isbn}")
    @Operation(summary = "Consultar datos de vista previa en OpenLibrary por ISBN")
    public ResponseEntity<ExternalBookDto> lookupByIsbn(@PathVariable String isbn) {
        return ResponseEntity.ok(bookService.lookupByIsbn(isbn));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Crear un nuevo libro (ADMIN)")
    public ResponseEntity<BookResponse> createBook(@Valid @RequestBody BookCreateRequest request) {
        BookResponse response = bookService.createBook(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Eliminar un libro por ID (ADMIN - Solo en estado DISPONIBLE)")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }
}
