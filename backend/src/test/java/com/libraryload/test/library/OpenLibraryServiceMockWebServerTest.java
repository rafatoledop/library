package com.libraryload.test.library;

import com.libraryload.test.library.dto.ExternalBookDto;
import com.libraryload.test.library.service.OpenLibraryService;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class OpenLibraryServiceMockWebServerTest {

    private MockWebServer mockWebServer;
    private OpenLibraryService openLibraryService;

    @BeforeEach
    void setUp() throws IOException {
        mockWebServer = new MockWebServer();
        mockWebServer.start();

        String baseUrl = mockWebServer.url("/").toString();
        openLibraryService = new OpenLibraryService(baseUrl);
    }

    @AfterEach
    void tearDown() throws IOException {
        mockWebServer.shutdown();
    }

    @Test
    void lookupByIsbn_WhenBookFound_ShouldReturnExternalBookData() {
        String jsonBody = """
                {
                    "title": "Clean Code",
                    "authors": [{"key": "/authors/OL1428286A"}],
                    "publish_date": "August 1, 2008",
                    "subjects": ["Computer programming", "Software development"]
                }
                """;

        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setHeader("Content-Type", "application/json")
                .setBody(jsonBody));

        Optional<ExternalBookDto> result = openLibraryService.lookupByIsbn("9780134685991");

        assertTrue(result.isPresent());
        ExternalBookDto data = result.get();
        assertEquals("Clean Code", data.title());
        assertEquals("/authors/OL1428286A", data.author());
        assertEquals("9780134685991", data.isbn());
        assertEquals(2008, data.publishYear());
        assertTrue(data.subjects().contains("Computer programming"));
    }

    @Test
    void lookupByIsbn_When404_ShouldReturnEmptyOptional() {
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(404));

        Optional<ExternalBookDto> result = openLibraryService.lookupByIsbn("9780134685991");

        assertTrue(result.isEmpty());
    }
}
