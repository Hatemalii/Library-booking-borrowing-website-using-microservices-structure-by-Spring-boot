package com.library.catalog.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.library.catalog.dto.ExternalBookDTO;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class ExternalBookClient {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ExternalBookDTO fetchBookDetailsByIsbn(String isbn) {
        String url = "https://openlibrary.org/api/books?bibkeys=ISBN:" + isbn + "&jscmd=data&format=json";
        
        try {
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            
            String nodeKey = "ISBN:" + isbn;
            if (root.has(nodeKey)) {
                JsonNode bookData = root.get(nodeKey);
                
                String title = bookData.has("title") ? bookData.get("title").asText() : "";
                
                // OpenLibrary data endpoint doesn't always have a good description, we'll try 'notes' or leave blank
                String description = "";
                if (bookData.has("notes")) {
                    description = bookData.get("notes").asText();
                }
                
                String authorName = "";
                if (bookData.has("authors") && bookData.get("authors").isArray() && bookData.get("authors").size() > 0) {
                    authorName = bookData.get("authors").get(0).get("name").asText();
                }
                
                String coverUrl = "";
                if (bookData.has("cover") && bookData.get("cover").has("large")) {
                    coverUrl = bookData.get("cover").get("large").asText();
                } else if (bookData.has("cover") && bookData.get("cover").has("medium")) {
                    coverUrl = bookData.get("cover").get("medium").asText();
                }
                
                return ExternalBookDTO.builder()
                        .title(title)
                        .isbn(isbn)
                        .description(description)
                        .authorName(authorName)
                        .coverUrl(coverUrl)
                        .build();
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch from Open Library API: " + e.getMessage());
        }
        
        return null;
    }
}
