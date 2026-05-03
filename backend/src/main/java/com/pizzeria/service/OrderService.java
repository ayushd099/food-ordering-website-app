package com.pizzeria.service;

import com.pizzeria.dto.OrderItemDTO;
import com.pizzeria.dto.OrderRequest;
import com.pizzeria.dto.OrderResponse;
import com.pizzeria.entity.Order;
import com.pizzeria.entity.OrderItem;
import com.pizzeria.entity.User;
import com.pizzeria.repository.OrderRepository;
import com.pizzeria.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Transactional
    public Order createOrder(OrderRequest request) {
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setTotalPrice(request.getTotalPrice());
        
        // Set delivery details
        order.setDeliveryName(request.getDeliveryName());
        order.setDeliveryPhone(request.getDeliveryPhone());
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setDeliveryCity(request.getDeliveryCity());
        order.setDeliveryPincode(request.getDeliveryPincode());
        order.setDeliveryInstructions(request.getDeliveryInstructions());
        
        // Set delivery system fields
        order.setDeliveryDistance(request.getDeliveryDistance());
        order.setDeliveryCharge(request.getDeliveryCharge());
        order.setItemsTotal(request.getItemsTotal());
        
        // Set payment fields
        order.setPaymentMethod(request.getPaymentMethod());
        order.setPaymentStatus(request.getPaymentStatus());
        
        Order savedOrder = orderRepository.save(order);
        
        List<OrderItem> items = request.getItems().stream()
            .map(itemDTO -> {
                OrderItem item = new OrderItem();
                item.setOrder(savedOrder);
                item.setFoodName(itemDTO.getFoodName());
                item.setQuantity(itemDTO.getQuantity());
                item.setPrice(itemDTO.getPrice());
                return item;
            })
            .collect(Collectors.toList());
        
        savedOrder.setItems(items);
        return orderRepository.save(savedOrder);
    }
    
    public List<OrderResponse> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByOrderDateDesc();
        
        return orders.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public List<OrderResponse> getUserOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByOrderDateDesc(userId);
        
        return orders.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    private OrderResponse convertToResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setUserId(order.getUserId());
        response.setTotalPrice(order.getTotalPrice());
        response.setOrderDate(order.getOrderDate());
        response.setStatus(order.getStatus());
        
        // Set delivery details
        response.setDeliveryName(order.getDeliveryName());
        response.setDeliveryPhone(order.getDeliveryPhone());
        response.setDeliveryAddress(order.getDeliveryAddress());
        response.setDeliveryCity(order.getDeliveryCity());
        response.setDeliveryPincode(order.getDeliveryPincode());
        response.setDeliveryInstructions(order.getDeliveryInstructions());
        
        // Set delivery system fields
        response.setDeliveryDistance(order.getDeliveryDistance());
        response.setDeliveryCharge(order.getDeliveryCharge());
        response.setItemsTotal(order.getItemsTotal());
        response.setPreparationTime(order.getPreparationTime());
        response.setDeliveryTime(order.getDeliveryTime());
        response.setEstimatedDeliveryTime(order.getEstimatedDeliveryTime());
        
        // Set payment fields
        response.setPaymentMethod(order.getPaymentMethod());
        response.setPaymentStatus(order.getPaymentStatus());
        
        // Get user details
        userRepository.findById(order.getUserId()).ifPresent(user -> {
            response.setUserName(user.getName());
            response.setUserEmail(user.getEmail());
        });
        
        // Convert items
        List<OrderItemDTO> itemDTOs = order.getItems().stream()
            .map(item -> new OrderItemDTO(
                item.getFoodName(),
                item.getQuantity(),
                item.getPrice()
            ))
            .collect(Collectors.toList());
        
        response.setItems(itemDTOs);
        return response;
    }
}
