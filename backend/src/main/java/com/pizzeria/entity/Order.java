package com.pizzeria.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private Long userId;
    
    @Column(nullable = false)
    private Double totalPrice;
    
    @Column(nullable = false)
    private LocalDateTime orderDate;
    
    @Column(nullable = false)
    private String status = "Placed";
    
    @Column(name = "delivery_name")
    private String deliveryName;
    
    @Column(name = "delivery_phone", length = 20)
    private String deliveryPhone;
    
    @Column(name = "delivery_address", columnDefinition = "TEXT")
    private String deliveryAddress;
    
    @Column(name = "delivery_city", length = 100)
    private String deliveryCity;
    
    @Column(name = "delivery_pincode", length = 10)
    private String deliveryPincode;
    
    @Column(name = "delivery_instructions", columnDefinition = "TEXT")
    private String deliveryInstructions;
    
    @Column(name = "delivery_distance")
    private Double deliveryDistance;
    
    @Column(name = "delivery_charge")
    private Double deliveryCharge;
    
    @Column(name = "items_total")
    private Double itemsTotal;
    
    @Column(name = "preparation_time")
    private Integer preparationTime;
    
    @Column(name = "delivery_time")
    private Integer deliveryTime;
    
    @Column(name = "estimated_delivery_time", length = 50)
    private String estimatedDeliveryTime;
    
    @Column(name = "payment_method", length = 20)
    private String paymentMethod;
    
    @Column(name = "payment_status", length = 20)
    private String paymentStatus;
    
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
    
    @PrePersist
    protected void onCreate() {
        orderDate = LocalDateTime.now();
    }
}
