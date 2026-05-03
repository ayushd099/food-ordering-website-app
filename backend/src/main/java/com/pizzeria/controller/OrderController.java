package com.pizzeria.controller;

import com.pizzeria.dto.OrderRequest;
import com.pizzeria.dto.OrderResponse;
import com.pizzeria.entity.MenuItem;
import com.pizzeria.entity.Order;
import com.pizzeria.service.MenuItemService;
import com.pizzeria.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;
    
    @Autowired
    private MenuItemService menuItemService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest request) {
        try {
            Order order = orderService.createOrder(request);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order created successfully");
            response.put("orderId", order.getId());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // User ke orders
    @GetMapping("/orders/user/{userId}")
    public ResponseEntity<List<OrderResponse>> getUserOrders(@PathVariable Long userId) {
        List<OrderResponse> orders = orderService.getUserOrders(userId);
        return ResponseEntity.ok(orders);
    }
    
    // Public menu endpoint - only available items
    @GetMapping("/menu")
    public ResponseEntity<List<MenuItem>> getPublicMenu() {
        List<MenuItem> allItems = menuItemService.getAllMenuItems();
        List<MenuItem> availableItems = allItems.stream()
            .filter(MenuItem::getAvailable)
            .collect(Collectors.toList());
        return ResponseEntity.ok(availableItems);
    }
}