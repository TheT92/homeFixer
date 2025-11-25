package com.homefixer.match.feign;

import java.util.List;
import java.util.Map;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

import com.homefixer.common.model.Order;
import com.homefixer.common.utils.ApiResponse;

@FeignClient(name = "order-service") // 注意：这里是服务名
// Note: This is the service name
public interface OrderClient {
    @PostMapping("/order/updateState")
    Boolean updateOrderState(@RequestBody Map<String, Object> data);
    
    /**
     * 查找所有待匹配的订单
     * 
     * Find all pending orders
     */
    @GetMapping("/order/clientCall/findPendingOrders")
    List<Order> findPendingOrders();
    
    /**
     * 查找新增的待匹配订单
     * 
     * Find new pending orders
     */
    @GetMapping("/order/clientCall/findNewPendingOrders")
    List<Order> findNewPendingOrders();

    @GetMapping("/order/{orderId}")
    ApiResponse<Order> getOrderDetail(@PathVariable("orderId") Integer orderId);
}
