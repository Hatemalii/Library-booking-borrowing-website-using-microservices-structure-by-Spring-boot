package com.library.purchaseservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateOrderRequest{

    @NotNull
    private Long bookId;

    @NotNull
    @Min(1)
    private Integer quantity;
    
}