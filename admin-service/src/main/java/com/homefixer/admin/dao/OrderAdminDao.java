package com.homefixer.admin.dao;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.admin.entity.OrderEntity;

@Repository
public interface OrderAdminDao extends JpaRepository<OrderEntity, Integer> {
    
    // 使用原生SQL查询，JOIN用户和工人表获取名字
    // Use native SQL query, JOIN user and worker tables to get names
    @Query(value = "SELECT o.id, o.uuid, o.user_id, o.worker_id, o.state, o.title, " +
                   "o.description, o.visit_date, o.create_time, o.complete_time, o.categories, " +
                   "o.address, o.house_number, o.latitude, o.longitude, o.del_flag, o.black_list, " +
                   "u.first_name as user_first_name, u.last_name as user_last_name, " +
                   "w.first_name as worker_first_name, w.last_name as worker_last_name " +
                   "FROM t_order o " +
                   "LEFT JOIN t_user u ON o.user_id = u.id " +
                   "LEFT JOIN t_worker w ON o.worker_id = w.id " +
                   "WHERE o.del_flag = false " +
                   "ORDER BY o.id DESC", nativeQuery = true)
    List<Object[]> findAllActiveOrdersWithNames(Pageable pageable);
    
    @Query("SELECT COUNT(o) FROM OrderEntity o WHERE o.delFlag = false")
    long countAllActiveOrders();
    
    @Query(value = "SELECT o.id, o.uuid, o.user_id, o.worker_id, o.state, o.title, " +
                   "o.description, o.visit_date, o.create_time, o.complete_time, o.categories, " +
                   "o.address, o.house_number, o.latitude, o.longitude, o.del_flag, o.black_list, " +
                   "u.first_name as user_first_name, u.last_name as user_last_name, " +
                   "w.first_name as worker_first_name, w.last_name as worker_last_name " +
                   "FROM t_order o " +
                   "LEFT JOIN t_user u ON o.user_id = u.id " +
                   "LEFT JOIN t_worker w ON o.worker_id = w.id " +
                   "WHERE o.del_flag = false AND o.title LIKE CONCAT('%', :keyword, '%') " +
                   "ORDER BY o.id DESC", nativeQuery = true)
    List<Object[]> findOrdersByTitleContainingWithNames(@Param("keyword") String keyword, Pageable pageable);
    
    @Query("SELECT COUNT(o) FROM OrderEntity o WHERE o.delFlag = false AND o.title LIKE %:keyword%")
    long countOrdersByTitleContaining(@Param("keyword") String keyword);
    
    @Query(value = "SELECT o.id, o.uuid, o.user_id, o.worker_id, o.state, o.title, " +
                   "o.description, o.visit_date, o.create_time, o.complete_time, o.categories, " +
                   "o.address, o.house_number, o.latitude, o.longitude, o.del_flag, o.black_list, " +
                   "u.first_name as user_first_name, u.last_name as user_last_name, " +
                   "w.first_name as worker_first_name, w.last_name as worker_last_name " +
                   "FROM t_order o " +
                   "LEFT JOIN t_user u ON o.user_id = u.id " +
                   "LEFT JOIN t_worker w ON o.worker_id = w.id " +
                   "WHERE o.del_flag = false AND o.state = :state " +
                   "ORDER BY o.id DESC", nativeQuery = true)
    List<Object[]> findOrdersByStateWithNames(@Param("state") Integer state, Pageable pageable);
    
    @Query("SELECT COUNT(o) FROM OrderEntity o WHERE o.delFlag = false AND o.state = :state")
    long countOrdersByState(@Param("state") Integer state);
    
    // 获取今天创建的新订单数量
    // Get count of new orders created today
    @Query(value = "SELECT COUNT(*) FROM t_order o " +
                   "WHERE o.del_flag = false " +
                   "AND DATE(o.create_time) = CURDATE()", nativeQuery = true)
    long countTodayNewOrders();

    Long countByDelFlagFalse();
    
    // 获取过去30天每天订单创建数据
    // Get daily order creation data for the past 30 days
    @Query(value = "SELECT DATE(o.create_time) as order_date, COUNT(*) as order_count " +
                   "FROM t_order o " +
                   "WHERE o.del_flag = false " +
                   "AND o.create_time >= DATE_SUB(CURDATE(), INTERVAL 29 DAY) " +
                   "GROUP BY DATE(o.create_time) " +
                   "ORDER BY order_date ASC", nativeQuery = true)
    List<Object[]> findDailyOrderCreationData();
    
    // 获取过去30天每天订单完成数据
    // Get daily order completion data for the past 30 days
    @Query(value = "SELECT DATE(o.complete_time) as complete_date, COUNT(*) as complete_count " +
                   "FROM t_order o " +
                   "WHERE o.del_flag = false " +
                   "AND o.complete_time IS NOT NULL " +
                   "AND o.complete_time >= DATE_SUB(CURDATE(), INTERVAL 29 DAY) " +
                   "GROUP BY DATE(o.complete_time) " +
                   "ORDER BY complete_date ASC", nativeQuery = true)
    List<Object[]> findDailyOrderCompletionData();
}
