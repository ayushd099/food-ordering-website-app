package com.pizzeria.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {
    private Long userId;
    private List<OrderItemDTO> items;
    private Double totalPrice;
    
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
    
    // Payment fields
    private String paymentMethod;
    private String paymentStatus;
}
