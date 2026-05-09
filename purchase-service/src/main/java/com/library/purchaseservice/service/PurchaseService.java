package com.library.purchaseservice.service;

import com.library.purchaseservice.dto.CreateOrderRequest;
import com.library.purchaseservice.dto.OrderResponse;

import java.util.List;

public interface PurchaseService {

    OrderResponse createOrder(Long memberId, CreateOrderRequest request);

    List<OrderResponse> getOrdersByMemberId(Long memberId);

    List<OrderResponse> getAllOrders();

    OrderResponse confirmOrder(Long orderId);

    OrderResponse completeOrder(Long orderId);

    OrderResponse cancelOrder(Long orderId, Long userId, String role);
}
