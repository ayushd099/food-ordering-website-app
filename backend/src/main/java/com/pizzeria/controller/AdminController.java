package com.pizzeria.controller;

import com.pizzeria.dto.*;
import com.pizzeria.entity.MenuItem;
import com.pizzeria.entity.Order;
import com.pizzeria.repository.OrderRepository;
import com.pizzeria.service.AdminService;
import com.pizzeria.service.MenuItemService;
import com.pizzeria.service.OrderService;
import com.pizzeria.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    
    @Autowired
    private AdminService adminService;
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private MenuItemService menuItemService;
    
    @Autowired
    private UserService userService;
    
    // Dashboard Stats
    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        DashboardStats stats = adminService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
    
    // Get all orders (already exists in OrderController but adding here for admin)
    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        List<OrderResponse> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }
    
    // Update order status
    @PutMapping("/order/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody UpdateOrderStatusRequest request) {
        try {
            Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
            
            order.setStatus(request.getStatus());
            orderRepository.save(order);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Order status updated successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update order status: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Update estimated delivery time
    @PutMapping("/order/{orderId}/delivery-time")
    public ResponseEntity<?> updateDeliveryTime(
            @PathVariable Long orderId,
            @RequestBody Map<String, Integer> request) {
        try {
            Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
            
            Integer preparationTime = request.get("preparationTime");
            Integer deliveryTime = request.get("deliveryTime");
            
            if (preparationTime != null && deliveryTime != null) {
                order.setPreparationTime(preparationTime);
                order.setDeliveryTime(deliveryTime);
                
                int totalTime = preparationTime + deliveryTime;
                order.setEstimatedDeliveryTime(totalTime + " minutes");
                
                orderRepository.save(order);
                
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Delivery time updated successfully");
                response.put("estimatedDeliveryTime", totalTime + " minutes");
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Preparation time and delivery time are required");
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update delivery time: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Get all users
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }
    
    // Menu Management
    @GetMapping("/menu")
    public ResponseEntity<List<MenuItem>> getAllMenuItems() {
        List<MenuItem> menuItems = menuItemService.getAllMenuItems();
        return ResponseEntity.ok(menuItems);
    }
    
    @PostMapping("/menu")
    public ResponseEntity<?> createMenuItem(@RequestBody MenuItemRequest request) {
        try {
            MenuItem menuItem = menuItemService.createMenuItem(request);
            return ResponseEntity.ok(menuItem);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create menu item: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PutMapping("/menu/{id}")
    public ResponseEntity<?> updateMenuItem(
            @PathVariable Long id,
            @RequestBody MenuItemRequest request) {
        try {
            MenuItem menuItem = menuItemService.updateMenuItem(id, request);
            return ResponseEntity.ok(menuItem);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update menu item: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @DeleteMapping("/menu/{id}")
    public ResponseEntity<?> deleteMenuItem(@PathVariable Long id) {
        try {
            menuItemService.deleteMenuItem(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Menu item deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete menu item: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Admin set password (first time)
    @PostMapping("/set-password")
    public ResponseEntity<?> adminSetPassword(@RequestBody SetPasswordRequest request) {
        try {
            // Check if user already has a password
            if (userService.hasPassword(request.getEmail())) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Password already set. Use change password instead.");
                return ResponseEntity.badRequest().body(error);
            }
            
            boolean success = userService.setPassword(request.getEmail(), request.getPassword());
            
            if (success) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Password set successfully");
                return ResponseEntity.ok(response);
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to set password");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Admin change password
    @PutMapping("/change-password")
    public ResponseEntity<?> adminChangePassword(@RequestBody ChangePasswordRequest request) {
        try {
            boolean success = userService.changePassword(
                request.getEmail(), 
                request.getCurrentPassword(), 
                request.getNewPassword()
            );
            
            if (success) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Password changed successfully");
                return ResponseEntity.ok(response);
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Current password is incorrect");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Verify UPI payment
    @PutMapping("/verify-payment/{orderId}")
    public ResponseEntity<?> verifyPayment(@PathVariable Long orderId) {
        try {
            Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
            
            // Only verify if payment method is UPI and status is PENDING
            if ("UPI".equals(order.getPaymentMethod()) && "PENDING".equals(order.getPaymentStatus())) {
                order.setPaymentStatus("PAID");
                orderRepository.save(order);
                
                Map<String, String> response = new HashMap<>();
                response.put("message", "Payment verified successfully");
                response.put("paymentStatus", "PAID");
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Payment cannot be verified. Either not UPI or already verified.");
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to verify payment: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
