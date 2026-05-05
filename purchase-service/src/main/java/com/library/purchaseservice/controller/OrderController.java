package com.library.purchaseservice.controller;

import com.library.purchaseservice.dto.CreateOrderRequest;
import com.library.purchaseservice.dto.OrderResponse;
import com.library.purchaseservice.service.PurchaseService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final PurchaseService purchaseService;

    public OrderController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    @PostMapping
    public OrderResponse createOrder(@Valid @RequestBody CreateOrderRequest request) {
        Long memberId = 1L;
        return purchaseService.createOrder(memberId, request);
    }

    @GetMapping("/my-orders")
    public List<OrderResponse> getMyOrders() {
        Long memberId = 1L;
        return purchaseService.getOrdersByMemberId(memberId);
    }

    @GetMapping
    public List<OrderResponse> getAllOrders() {
        return purchaseService.getAllOrders();
    }

    @PutMapping("/{orderId}/confirm")
    public OrderResponse confirmOrder(@PathVariable Long orderId) {
        return purchaseService.confirmOrder(orderId);
    }

    @PutMapping("/{orderId}/complete")
    public OrderResponse completeOrder(@PathVariable Long orderId) {
        return purchaseService.completeOrder(orderId);
    }

    @PutMapping("/{orderId}/cancel")
    public OrderResponse cancelOrder(@PathVariable Long orderId) {
        return purchaseService.cancelOrder(orderId);
    }
}
