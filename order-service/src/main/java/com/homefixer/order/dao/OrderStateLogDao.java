package com.homefixer.order.dao;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.order.entity.OrderStateLogEntity;

@Repository
public interface OrderStateLogDao extends JpaRepository<OrderStateLogEntity, Integer> {
    public List<OrderStateLogEntity> findByOrderIdOrderByCreateTimeDesc(Integer orderId);
}
