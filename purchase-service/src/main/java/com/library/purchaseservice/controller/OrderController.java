package com.library.purchaseservice.controller;

import com.library.purchaseservice.dto.CreateOrderRequest;
import com.library.purchaseservice.dto.OrderResponse;
import com.library.purchaseservice.service.PurchaseService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final PurchaseService purchaseService;

    public OrderController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    @PostMapping
    public OrderResponse createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @RequestHeader("X-User-Id") Long memberId) {
        return purchaseService.createOrder(memberId, request);
    }

    @GetMapping("/my-orders")
    public List<OrderResponse> getMyOrders(@RequestHeader("X-User-Id") Long memberId) {
        return purchaseService.getOrdersByMemberId(memberId);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @GetMapping
    public List<OrderResponse> getAllOrders() {
        return purchaseService.getAllOrders();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @PutMapping("/{orderId}/confirm")
    public OrderResponse confirmOrder(@PathVariable Long orderId) {
        return purchaseService.confirmOrder(orderId);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @PutMapping("/{orderId}/complete")
    public OrderResponse completeOrder(@PathVariable Long orderId) {
        return purchaseService.completeOrder(orderId);
    }

    @PutMapping("/{orderId}/cancel")
    public OrderResponse cancelOrder(
            @PathVariable Long orderId,
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("X-User-Role") String role) {
        return purchaseService.cancelOrder(orderId, userId, role);
    }
}
