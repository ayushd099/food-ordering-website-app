package com.pizzeria.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    private Long totalOrders;
    private Long todayOrders;
    private Double totalRevenue;
    private Long pendingOrders;
    private Long deliveredOrders;
}
