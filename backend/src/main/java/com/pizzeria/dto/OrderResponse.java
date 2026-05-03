package com.pizzeria.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private Double totalPrice;
    private LocalDateTime orderDate;
    private String status;
    private List<OrderItemDTO> items;
    
    // Delivery details
    private String deliveryName;
    private String deliveryPhone;
    private String deliveryAddress;
    private String deliveryCity;
    private String deliveryPincode;
    private String deliveryInstructions;
    
    // Delivery system fields
    private Double deliveryDistance;
    private Double deliveryCharge;
    private Double itemsTotal;
    private Integer preparationTime;
    private Integer deliveryTime;
    private String estimatedDeliveryTime;
    
    // Payment fields
    private String paymentMethod;
    private String paymentStatus;
}
