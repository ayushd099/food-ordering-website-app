package com.pizzeria.repository;

import com.pizzeria.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserId(Long userId);
    List<Order> findAllByOrderByOrderDateDesc();
    List<Order> findByUserIdOrderByOrderDateDesc(Long userId);
}
