package com.homefixer.order.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.homefixer.common.enums.OrderState;
import com.homefixer.order.dao.OrderDao;
import com.homefixer.order.dao.OrderStateLogDao;
import com.homefixer.order.entity.OrderEntity;
import com.homefixer.order.entity.OrderStateLogEntity;

import lombok.extern.slf4j.Slf4j;

/**
 * 订单超时自动取消服务
 * 处理以下超时情况：
 * 1. visitDate为今天的订单，截止到早上3点还没有人接单
 * 2. 已经有工人接单的订单，直到晚上11:59:59工人都还没有上门
 * 
 * Order timeout auto-cancellation service
 * Handles the following timeout situations:
 * 1. Orders with visitDate today, no worker accepted by 3 AM
 * 2. Orders with assigned workers, workers haven't visited by 11:59:59 PM
 */
@Slf4j
@Service
public class OrderTimeoutService {

    @Autowired
    private OrderDao orderDao;
    
    @Autowired
    private OrderStateLogDao orderStateLogDao;

    @Value("${scheduling.order-timeout.enabled:true}")
    private boolean timeoutCheckEnabled;

    @Value("${scheduling.order-timeout.unassigned-check-cron:0 0 3 * * ?}")
    private String unassignedCheckCron;

    @Value("${scheduling.order-timeout.unvisited-check-cron:59 59 23 * * ?}")
    private String unvisitedCheckCron;

    /**
     * 每天早上3点检查未接单的超时订单
     * 对于visitDate为今天的订单，如果还没有工人接单，自动取消
     * 
     * Check unassigned timeout orders every morning at 3 AM
     * For orders with visitDate today, if no worker accepted, auto cancel
     */
    @Scheduled(cron = "${scheduling.order-timeout.unassigned-check-cron:0 0 3 * * ?}")
    @Transactional(rollbackFor = Exception.class)
    public void cancelUnassignedOrders() {
        if (!timeoutCheckEnabled) {
            log.debug("Order timeout check disabled, skipping unassigned timeout check");
            // Order timeout check disabled, skip unassigned timeout check
            return;
        }
        
        log.info("Starting to check unassigned timeout orders...");
        // Start checking unassigned timeout orders...
        
        try {
            LocalDate today = LocalDate.now();
            // 查找visitDate为今天，状态为已创建，且没有工人接单的订单
            // Find orders with visitDate today, status created, and no worker accepted
            List<OrderEntity> timeoutOrders = orderDao.findUnassignedOrdersByVisitDate(today);
            for (OrderEntity order : timeoutOrders) {
                try {
                    // 更新订单状态为已取消
                    // Update order status to cancelled
                    order.setState(OrderState.CANCELLED.getCode());
                    orderDao.save(order);
                    
                    // 记录状态变更日志
                    // Record state change log
                    OrderStateLogEntity stateLog = new OrderStateLogEntity();
                    stateLog.setOrderId(order.getId());
                    stateLog.setOrderState(OrderState.CANCELLED.getCode());
                    stateLog.setDescription("No worker accepted the order, order has been cancelled.");
                    stateLog.setCreateTime(java.time.Instant.now());
                    orderStateLogDao.save(stateLog);                    
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * 每天晚上11:59:59检查已分配但工人未上门的超时订单
     * 对于已分配工人的订单，如果工人还没上门，自动取消
     */
    @Scheduled(cron = "${scheduling.order-timeout.unvisited-check-cron:59 59 23 * * ?}")
    @Transactional(rollbackFor = Exception.class)
    public void cancelUnvisitedOrders() {
        if (!timeoutCheckEnabled) {
            return;
        }
        
        try {
            LocalDate today = LocalDate.now();
            
            // 查找visitDate为今天，状态为已分配，但工人未上门的订单
            List<OrderEntity> timeoutOrders = orderDao.findAssignedButNotVisitedOrdersByVisitDate(today);
            for (OrderEntity order : timeoutOrders) {
                try {
                    // 更新订单状态为已取消
                    // Update order status to cancelled
                    order.setState(OrderState.CANCELLED.getCode());
                    orderDao.save(order);
                    
                    // 记录状态变更日志
                    // Record state change log
                    OrderStateLogEntity stateLog = new OrderStateLogEntity();
                    stateLog.setOrderId(order.getId());
                    stateLog.setOrderState(OrderState.CANCELLED.getCode());
                    stateLog.setDescription("Worker failed to arrive at the agreed time, order was cancelled.");
                    stateLog.setCreateTime(java.time.Instant.now());
                    orderStateLogDao.save(stateLog);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * 手动触发超时订单检查（用于测试或紧急情况）
     */
    public void manualCheckTimeoutOrders() {
        log.info("Manually triggering timeout order check...");
        cancelUnassignedOrders();
        cancelUnvisitedOrders();
    }

    /**
     * 获取当前配置信息
     */
    public String getConfigurationInfo() {
        return String.format("Order timeout check - enabled: %s, unassigned check time: %s, worker unvisit time: %s", 
            timeoutCheckEnabled, unassignedCheckCron, unvisitedCheckCron);
    }
}
