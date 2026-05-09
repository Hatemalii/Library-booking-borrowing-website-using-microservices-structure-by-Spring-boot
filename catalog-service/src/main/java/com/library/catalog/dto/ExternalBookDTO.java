package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExternalBookDTO {
    private String title;
    private String isbn;
    private String description;
    private String coverUrl;
    private String authorName;
}
