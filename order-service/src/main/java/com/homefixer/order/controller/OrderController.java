package com.homefixer.order.controller;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.OrderCategory;
import com.homefixer.common.model.OrderListItem;
import com.homefixer.common.dto.WorkerOrderDTO;
import com.homefixer.common.enums.OrderState;
import com.homefixer.order.service.OrderService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@RestController
@RequestMapping("/order")
public class OrderController {
    @Autowired
    private OrderService orderService;

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<Order>> getOrderDetail(@PathVariable Integer orderId) {
        ApiResponse<Order> response = orderService.getOrderDetail(orderId);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/pendingOrder")
    public ResponseEntity<ApiResponse<OrderListItem>> getUserPendingOrder(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<OrderListItem> response = orderService.getUserPendingOrder(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/myOrders")
    public ResponseEntity<ApiResponse<List<Order>>> getUserOrders(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<List<Order>> response = orderService.getUserOrders(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // create a new order
    @PostMapping(value = "/create", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Integer>> createOrder(
            @RequestParam(value = "images", required = false) List<MultipartFile> images,
            @RequestParam("orderData") String orderData,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<Integer> response = orderService.createOrder(orderData, images, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // user cancel an order
    @PostMapping("/cancel/{orderId}")
    public ResponseEntity<ApiResponse<String>> cancelOrder(@PathVariable Integer orderId,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = orderService.cancelOrder(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // user evaluate the order and worker once the order has finished
    @PostMapping("/evaluate")
    public String evaluatelOrder(@RequestBody String entity) {
        // TODO: process POST request

        return entity;
    }

    @PostMapping("/updateState")
    public boolean updateOrderState(@RequestBody Map<String, Object> data) {
        Integer orderId = (Integer) data.get("orderId");
        Integer workerId = (Integer) data.get("workerId");
        Integer nextState = (Integer) data.get("nextState");
        String description = (String) data.get("description");

        if (description == null) {
            description = "Order status updated to: " + OrderState.getNameByCode(nextState);
            // Order status updated to:
        }

        orderService.updateOrderState(orderId, nextState, description, workerId);
        return true;
    }

    @GetMapping("/getOrderCategories")
    public ResponseEntity<ApiResponse<List<OrderCategory>>> getOrderCategories() {
        ApiResponse<List<OrderCategory>> response = orderService.getOrderCategories();
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    /**
     * 查找所有待匹配的订单
     * 供match-service调用，用于预热机制
     * 
     * Find all pending orders
     * Called by match-service for warm-up mechanism
     */
    @GetMapping("/clientCall/findPendingOrders")
    public List<Order> findPendingOrders() {
        ApiResponse<List<Order>> response = orderService.findPendingOrders();
        System.out.println(response.getData().size() + "  ----------------------------------");
        if (response.getStatus() == HttpStatus.OK.value()) {
            return response.getData();
        } else {
            return new ArrayList<>();
        }
    }

    /**
     * 查找新增的待匹配订单
     * 供match-service调用，用于定时扫描
     * 
     * Find new pending orders
     * Called by match-service for scheduled scanning
     */
    @GetMapping("/clientCall/findNewPendingOrders")
    public List<Order> findNewPendingOrders() {
        ApiResponse<List<Order>> response = orderService.findNewPendingOrders();
        if (response.getStatus() == HttpStatus.OK.value()) {
            return response.getData();
        } else {
            return new ArrayList<>();
        }
    }

    /**
     * 获取工人的订单列表（供worker-service调用）
     * 返回原始数据，不使用ResponseEntity包裹
     * 
     * Get worker order list (called by worker-service)
     * Returns raw data, not wrapped in ResponseEntity
     */
    @GetMapping("/worker/myOrders")
    public ResponseEntity<ApiResponse<List<WorkerOrderDTO>>> getWorkerOrdersCalendar(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<List<WorkerOrderDTO>> response = orderService.getWorkerOrdersCalendar(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 用户验收
    // User acceptance
    @GetMapping("/acceptQuality/{orderId}")
    public ResponseEntity<ApiResponse<String>> acceptQuality(@PathVariable("orderId") Integer orderId,
            @RequestHeader("Authorization") String token) {
        ApiResponse<String> response = orderService.acceptQuality(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 用户拒绝验收
    // User rejection
    @GetMapping("/rejectQuality/{orderId}")
    public ResponseEntity<ApiResponse<String>> rejectQuality(@PathVariable("orderId") Integer orderId,
            @RequestHeader("Authorization") String token) {
        ApiResponse<String> response = orderService.rejectQuality(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 用户评论订单
    // User comment order
    @PostMapping("/comment/{orderId}")
    public ResponseEntity<ApiResponse<String>> commentOrder(@PathVariable("orderId") Integer orderId,
            @RequestHeader("Authorization") String token, @RequestBody Map<String, Object> commentData) {
        ApiResponse<String> response = orderService.commentOrder(orderId, token, commentData);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // ------------------------Worker call start---------------------------//
    // Worker call start
    // 工人拒绝订单
    // Worker reject order
    @GetMapping("/reject/{orderId}")
    public ResponseEntity<ApiResponse<String>> rejectOrder(@PathVariable Integer orderId,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = orderService.workerReject(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 工人点击到达按钮，到达用户家中
    // Worker clicks arrive button, arrives at user's home
    @GetMapping("/arrive/{orderId}")
    public ResponseEntity<ApiResponse<String>> workerArrive(@PathVariable Integer orderId,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = orderService.workerArrive(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 工人点击完工按钮
    // Worker clicks completion button
    @GetMapping("/complete/{orderId}")
    public ResponseEntity<ApiResponse<String>> completeOrder(@PathVariable Integer orderId,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = orderService.workerComplete(orderId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // -------------------------Worker call end----------------------------//
    // Worker call end
}
