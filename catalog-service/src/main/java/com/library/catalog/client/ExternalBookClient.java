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
        String url = "https://www.googleapis.com/books/v1/volumes?q=isbn:" + isbn;
        
        try {
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            
            if (root.has("items") && root.get("items").isArray() && root.get("items").size() > 0) {
                JsonNode volumeInfo = root.get("items").get(0).get("volumeInfo");
                
                String title = volumeInfo.has("title") ? volumeInfo.get("title").asText() : "";
                String description = volumeInfo.has("description") ? volumeInfo.get("description").asText() : "";
                
                String authorName = "";
                if (volumeInfo.has("authors") && volumeInfo.get("authors").isArray() && volumeInfo.get("authors").size() > 0) {
                    authorName = volumeInfo.get("authors").get(0).asText();
                }
                
                String coverUrl = "";
                if (volumeInfo.has("imageLinks") && volumeInfo.get("imageLinks").has("thumbnail")) {
                    coverUrl = volumeInfo.get("imageLinks").get("thumbnail").asText();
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
            System.err.println("Failed to fetch from Google Books API: " + e.getMessage());
        }
        
        return null;
    }
}
