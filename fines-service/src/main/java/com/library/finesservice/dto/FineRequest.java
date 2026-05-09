package com.library.finesservice.dto;

import lombok.Data;

@Data
public class FineRequest {
    private Long userId;
    private Long loanId;
    private Double amount;
    private String reason;
}
