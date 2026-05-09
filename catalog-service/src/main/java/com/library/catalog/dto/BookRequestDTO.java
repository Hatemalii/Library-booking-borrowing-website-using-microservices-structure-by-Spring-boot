package com.library.catalog.dto;

import lombok.Data;
import java.util.List;

@Data
public class BookRequestDTO {

    private String title;
    private String isbn;
    private String description;
    private String coverUrl;
    private int borrowStock;
    private int purchaseStock;
    private double price;


    private String authorName;
    private List<String> genreNames;
}