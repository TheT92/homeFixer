package com.homefixer.match.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.match.entity.OrderWorkerEntity;

import java.util.Optional;

@Repository
public interface MatchServiceDao extends JpaRepository<OrderWorkerEntity, Integer> {
    
    /**
     * 根据订单ID查找订单-工人关联关系
     * 
     * Find order-worker relationship by order ID
     */
    @Query("SELECT ow FROM OrderWorkerEntity ow WHERE ow.orderId = :orderId AND ow.isActive = true AND ow.delFlag = false")
    Optional<OrderWorkerEntity> findByOrderId(@Param("orderId") Integer orderId);
}
