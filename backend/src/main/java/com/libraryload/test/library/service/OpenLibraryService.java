package com.libraryload.test.library.service;

import com.libraryload.test.library.dto.ExternalBookDto;
import com.libraryload.test.library.dto.OpenLibraryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class OpenLibraryService {

    private static final Pattern YEAR_PATTERN = Pattern.compile("\\b(\\d{4})\\b");
    private final RestClient restClient;

    public OpenLibraryService(@Value("${app.openlibrary.base-url:https://openlibrary.org}") String baseUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    @Cacheable(value = "openLibraryLookup", key = "#isbn")
    public Optional<ExternalBookDto> lookupByIsbn(String isbn) {
        try {
            OpenLibraryResponse response = restClient.get()
                    .uri("/isbn/{isbn}.json", isbn)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(OpenLibraryResponse.class);

            if (response == null || response.title() == null) {
                return Optional.empty();
            }

            return Optional.of(toExternalBookData(isbn, response));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private ExternalBookDto toExternalBookData(String isbn, OpenLibraryResponse resp) {
        String title = resp.title();
        String author = (resp.authors() != null && !resp.authors().isEmpty())
                ? resp.authors().get(0).key()
                : "Autor Desconocido";

        String coverUrl = (resp.covers() != null && !resp.covers().isEmpty())
                ? "https://covers.openlibrary.org/b/id/" + resp.covers().get(0) + "-L.jpg"
                : "https://covers.openlibrary.org/b/isbn/" + isbn + "-L.jpg";

        String subjects = (resp.subjects() != null && !resp.subjects().isEmpty())
                ? String.join(", ", resp.subjects().subList(0, Math.min(resp.subjects().size(), 3)))
                : null;

        Integer publishYear = null;
        if (resp.publishDate() != null) {
            Matcher matcher = YEAR_PATTERN.matcher(resp.publishDate());
            if (matcher.find()) {
                try {
                    publishYear = Integer.parseInt(matcher.group(1));
                } catch (NumberFormatException ignored) {
                }
            }
        }

        return new ExternalBookDto(title, author, isbn, coverUrl, subjects, publishYear);
    }
}
