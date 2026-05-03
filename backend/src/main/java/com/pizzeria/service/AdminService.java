package com.pizzeria.service;

import com.pizzeria.dto.DashboardStats;
import com.pizzeria.dto.UserResponse;
import com.pizzeria.entity.Order;
import com.pizzeria.entity.User;
import com.pizzeria.repository.OrderRepository;
import com.pizzeria.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public DashboardStats getDashboardStats() {
        DashboardStats stats = new DashboardStats();
        
        // Total orders
        stats.setTotalOrders((long) orderRepository.findAll().size());
        
        // Today's orders
        LocalDateTime startOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime endOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);
        List<Order> todayOrders = orderRepository.findAll().stream()
            .filter(order -> order.getOrderDate().isAfter(startOfDay) && order.getOrderDate().isBefore(endOfDay))
            .collect(Collectors.toList());
        stats.setTodayOrders((long) todayOrders.size());
        
        // Total revenue
        Double totalRevenue = orderRepository.findAll().stream()
            .mapToDouble(Order::getTotalPrice)
            .sum();
        stats.setTotalRevenue(totalRevenue);
        
        // Pending orders
        Long pendingOrders = orderRepository.findAll().stream()
            .filter(order -> "Placed".equals(order.getStatus()) || "Preparing".equals(order.getStatus()))
            .count();
        stats.setPendingOrders(pendingOrders);
        
        // Delivered orders
        Long deliveredOrders = orderRepository.findAll().stream()
            .filter(order -> "Delivered".equals(order.getStatus()))
            .count();
        stats.setDeliveredOrders(deliveredOrders);
        
        return stats;
    }
    
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(this::convertToUserResponse)
            .collect(Collectors.toList());
    }
    
    private UserResponse convertToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().toString());
        response.setVerified(user.getVerified());
        
        // Count user's orders
        Long orderCount = orderRepository.findByUserId(user.getId()).stream().count();
        response.setTotalOrders(orderCount);
        
        // Note: createdAt will be null if User entity doesn't have this field
        // You may need to add it to User entity
        response.setCreatedAt(null);
        
        return response;
    }
}
