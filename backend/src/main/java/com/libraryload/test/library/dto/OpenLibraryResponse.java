package com.libraryload.test.library.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record OpenLibraryResponse(
    String title,

    @JsonProperty("publish_date")
    String publishDate,

    List<String> author,

    List<AuthorRef> authors,

    List<String> subjects,

    List<String> publishers,

    List<Integer> covers
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record AuthorRef(
        String key,
        String name
    ) {}
}
