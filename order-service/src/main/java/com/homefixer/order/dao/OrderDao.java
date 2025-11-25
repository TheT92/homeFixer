package com.homefixer.order.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.order.dto.OrderListItemDTO;
import com.homefixer.order.entity.OrderEntity;
import com.homefixer.common.utils.Constants;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderDao extends JpaRepository<OrderEntity, Integer> {
    public List<OrderEntity> findByUserIdAndDelFlagFalseOrderByCreateTimeDesc(Integer userId);

    public List<OrderEntity> findByWorkerIdAndDelFlagFalseOrderByCreateTimeDesc(Integer workerId);

    @Query(value = "select a.id, a.uuid, a.user_id, a.title, a.description, a.create_time, a.complete_time, a.state from t_order a WHERE a.user_id = :userId AND a.del_flag = 0 AND a.state >= "
            + Constants.ORDER_STATE_CREATED + " AND a.state <= " + Constants.ORDER_STATE_WORKER_COMPLETED + " ORDER BY a.create_time DESC LIMIT 1", nativeQuery = true)
    public Optional<OrderListItemDTO> getUserPendingOrder(Integer userId);

    /**
     * 查找所有待匹配的订单
     * 状态为"已创建"但还没有分配工人的订单
     * 
     * Find all pending orders
     * Orders with status "created" but not yet assigned to workers
     */
    @Query(value = "SELECT a.* FROM t_order a WHERE a.del_flag = 0 AND a.state = " + Constants.ORDER_STATE_CREATED + " OR a.state = " + Constants.ORDER_STATE_REJECTED + " AND a.worker_id IS NULL ORDER BY a.create_time ASC", nativeQuery = true)
    public List<OrderEntity> findPendingOrders();

    /**
     * 查找新增的待匹配订单
     * 可以通过时间范围过滤，避免重复处理
     * 
     * Find new pending orders
     * Can filter by time range to avoid duplicate processing
     */
    @Query(value = "SELECT a.* FROM t_order a WHERE a.del_flag = 0 AND a.create_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR) AND a.state = " + Constants.ORDER_STATE_CREATED + " OR a.state = " + Constants.ORDER_STATE_REJECTED + " AND a.worker_id IS NULL ORDER BY a.create_time ASC", nativeQuery = true)
    public List<OrderEntity> findNewPendingOrders();

    /**
     * 查找分配给指定工人的订单
     * 状态为已分配、进行中等
     * 
     * Find orders assigned to specified worker
     * Status is assigned, in progress, etc.
     */
    @Query(value = "SELECT a.* " +
            "FROM t_order a " +
            "WHERE a.del_flag = 0 " +
            "AND a.worker_id = :workerId " +
            "AND a.state > " + Constants.ORDER_STATE_CANCELLED + " " +
            "AND a.state < " + Constants.ORDER_STATE_WORKER_COMPLETED + " " +
            "ORDER BY a.visit_date ASC, a.create_time ASC", nativeQuery = true)
    public List<OrderEntity> getWorkerOrdersCalendar(Integer workerId);

    /**
     * 查找指定访问日期且未分配工人的超时订单
     * 用于早上3点检查未接单的订单
     * 
     * Find timeout orders for specified visit date without assigned workers
     * Used for 3 AM check of unassigned orders
     */
    @Query(value = "SELECT a.* FROM t_order a " +
            "WHERE a.del_flag = 0 " +
            "AND a.visit_date <= :visitDate " +
            "AND a.state = " + Constants.ORDER_STATE_CREATED + " " +
            "AND a.worker_id IS NULL " +
            "ORDER BY a.create_time ASC", nativeQuery = true)
    public List<OrderEntity> findUnassignedOrdersByVisitDate(@Param("visitDate") LocalDate visitDate);

    /**
     * 查找指定访问日期且已分配工人但工人未上门的超时订单
     * 用于晚上11:59:59检查工人未上门的订单
     * 
     * Find timeout orders for specified visit date with assigned workers but workers not visited
     * Used for 11:59:59 PM check of orders where workers haven't visited
     */
    @Query(value = "SELECT a.* FROM t_order a " +
            "WHERE a.del_flag = 0 " +
            "AND a.visit_date <= :visitDate " +
            "AND a.state = " + Constants.ORDER_STATE_ASSIGNED + " " +
            "AND a.worker_id IS NOT NULL " +
            "ORDER BY a.create_time ASC", nativeQuery = true)
    public List<OrderEntity> findAssignedButNotVisitedOrdersByVisitDate(@Param("visitDate") LocalDate visitDate);
    public Boolean existsByIdAndWorkerIdAndDelFlagFalse(Integer orderId, Integer workerId);
}
