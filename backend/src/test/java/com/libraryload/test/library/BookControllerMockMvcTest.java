package com.libraryload.test.library;

import com.libraryload.test.library.dto.BookCreateRequest;
import com.libraryload.test.library.dto.BookResponse;
import com.libraryload.test.library.exception.DuplicateIsbnException;
import com.libraryload.test.library.service.BookService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class BookControllerMockMvcTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockitoBean
    private BookService bookService;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @WithMockUser(roles = "BIBLIOTECARIO")
    void getAllBooks_ShouldReturn200AndBookList() throws Exception {
        BookResponse book = new BookResponse(
                1L, "Clean Code", "Robert C. Martin", "9780132350884", 2008,
                "DISPONIBLE", "Disponible", "http://cover.url", "Programming"
        );

        when(bookService.getAllBooks()).thenReturn(List.of(book));

        mockMvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].title").value("Clean Code"))
                .andExpect(jsonPath("$[0].isbn").value("9780132350884"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void createBook_WithDuplicateIsbn_ShouldReturn409Conflict() throws Exception {
        when(bookService.createBook(any(BookCreateRequest.class)))
                .thenThrow(new DuplicateIsbnException("El ISBN 9780132350884 ya está registrado en el sistema"));

        String payload = """
                {
                    "title": "Clean Code",
                    "author": "Robert C. Martin",
                    "isbn": "9780132350884",
                    "publicationYear": 2008
                }
                """;

        mockMvc.perform(post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_ISBN"))
                .andExpect(jsonPath("$.message").value("El ISBN 9780132350884 ya está registrado en el sistema"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void createBook_WithInvalidPayload_ShouldReturn400BadRequest() throws Exception {
        String invalidPayload = """
                {
                    "title": "",
                    "isbn": ""
                }
                """;

        mockMvc.perform(post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }
}
