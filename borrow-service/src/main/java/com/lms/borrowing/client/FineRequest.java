package com.lms.borrowing.client;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FineRequest {
    private Long userId;
    private Long loanId;
    private Double amount;
    private String reason;
}
