package com.lms.borrowing.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AvailabilityResponse {
    private boolean borrowAvailable;
    private boolean purchaseAvailable;
    private double price;
}
