package com.libraryload.test.library.repository;

import com.libraryload.test.library.domain.Book;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbn(String isbn);
    boolean existsByIsbn(String isbn);
    long countByStatusCode(String statusCode);
}
