package com.lms.borrowing.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "catalog-service")
public interface CatalogClient {

    @GetMapping("/books/{id}/availability")
    AvailabilityResponse checkAvailability(@PathVariable("id") Long id);

    @PatchMapping("/books/{id}/borrow-stock")
    Void updateBorrowStock(@PathVariable("id") Long id, @RequestParam("delta") int delta);
}
