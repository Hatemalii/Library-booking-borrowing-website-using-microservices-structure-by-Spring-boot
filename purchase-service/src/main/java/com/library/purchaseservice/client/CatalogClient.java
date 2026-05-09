package com.library.purchaseservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "catalog-service")
public interface CatalogClient {

    @GetMapping("/books/{id}/availability")
    AvailabilityResponse checkAvailability(@PathVariable("id") Long id);

    @PutMapping("/books/{id}/purchase-stock")
    Void decrementPurchaseStock(@PathVariable("id") Long id, @RequestParam("delta") int delta);
}
