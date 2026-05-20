package com.library.purchaseservice.service;

import com.library.purchaseservice.dto.CreateOrderRequest;
import com.library.purchaseservice.dto.OrderResponse;
import com.library.purchaseservice.entity.Order;
import com.library.purchaseservice.entity.OrderStatus;
import com.library.purchaseservice.event.PurchaseEventPublisher;
import com.library.purchaseservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import com.library.purchaseservice.client.CatalogClient;
import com.library.purchaseservice.client.NotificationClient;
import com.library.purchaseservice.client.NotificationRequest;
import com.library.purchaseservice.client.AvailabilityResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PurchaseServiceImpl implements PurchaseService {

    private final OrderRepository orderRepository;
    private final CatalogClient catalogClient;
    private final NotificationClient notificationClient;
    private final PurchaseEventPublisher eventPublisher;

    public PurchaseServiceImpl(OrderRepository orderRepository, CatalogClient catalogClient,
            NotificationClient notificationClient, PurchaseEventPublisher eventPublisher) {
        this.orderRepository = orderRepository;
        this.catalogClient = catalogClient;
        this.notificationClient = notificationClient;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public OrderResponse createOrder(Long memberId, CreateOrderRequest request) {
        AvailabilityResponse availability = catalogClient.checkAvailability(request.getBookId());
        if (availability == null || !availability.isPurchaseAvailable()) {
            throw new RuntimeException("Book is not available for purchase.");
        }

        Order order = new Order();
        order.setMemberId(memberId);
        order.setBookId(request.getBookId());
        order.setQuantity(request.getQuantity());

        BigDecimal unitPrice = BigDecimal.valueOf(availability.getPrice());
        order.setUnitPrice(unitPrice);
        order.setTotalPrice(unitPrice.multiply(BigDecimal.valueOf(request.getQuantity())));

        Order savedOrder = orderRepository.save(order);
        catalogClient.decrementPurchaseStock(order.getBookId(), -request.getQuantity());

        eventPublisher.publishPurchaseCreated(memberId, request.getBookId());

        return mapToOrderResponse(savedOrder);

    }

    @Override
    public List<OrderResponse> getOrdersByMemberId(Long memberId) {
        return orderRepository.findByMemberId(memberId)
                .stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse confirmOrder(Long orderId) {
        Order order = findOrderById(orderId);

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException("Only pending orders can be confirmed.");
        }

        order.setStatus(OrderStatus.CONFIRMED);
        Order updatedOrder = orderRepository.save(order);

        // Notify user
        NotificationRequest notif = NotificationRequest.builder()
                .userId(order.getMemberId())
                .type("PURCHASE_CONFIRMED")
                .title("Order Confirmed")
                .message("Your order for book " + order.getBookId() + " is confirmed.")
                .build();
        notificationClient.sendNotification(notif);

        return mapToOrderResponse(updatedOrder);
    }

    @Override
    public OrderResponse completeOrder(Long orderId) {
        Order order = findOrderById(orderId);

        if (order.getStatus() != OrderStatus.CONFIRMED) {
            throw new RuntimeException("Only confirmed orders can be completed.");
        }

        order.setStatus(OrderStatus.COMPLETED);
        Order updatedOrder = orderRepository.save(order);

        // Stock is already decremented upon creation

        return mapToOrderResponse(updatedOrder);
    }

    @Override
    public OrderResponse cancelOrder(Long orderId, Long userId, String role) {
        Order order = findOrderById(orderId);

        if (!role.equals("ADMIN") && !role.equals("LIBRARIAN") && !order.getMemberId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You can only cancel your own orders.");
        }

        if (order.getStatus() == OrderStatus.COMPLETED) {
            throw new RuntimeException("Completed orders cannot be cancelled.");
        }

        order.setStatus(OrderStatus.CANCELLED);
        Order updatedOrder = orderRepository.save(order);

        // Restock in catalog
        catalogClient.decrementPurchaseStock(order.getBookId(), order.getQuantity());

        return mapToOrderResponse(updatedOrder);
    }

    private OrderResponse mapToOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setMemberId(order.getMemberId());
        response.setBookId(order.getBookId());
        response.setQuantity(order.getQuantity());
        response.setUnitPrice(order.getUnitPrice());
        response.setTotalPrice(order.getTotalPrice());
        response.setStatus(order.getStatus());
        response.setCreatedAt(order.getCreatedAt());
        response.setUpdatedAt(order.getUpdatedAt());
        return response;
    }

    private Order findOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
    }
}
