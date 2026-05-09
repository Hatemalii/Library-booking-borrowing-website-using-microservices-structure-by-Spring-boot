package com.library.purchaseservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "catalog-service")
public interface CatalogClient {

    @GetMapping("/books/{id}/availability")
    AvailabilityResponse checkAvailability(@PathVariable("id") Long id);

    @PatchMapping("/books/{id}/purchase-stock")
    Void decrementPurchaseStock(@PathVariable("id") Long id);
}
