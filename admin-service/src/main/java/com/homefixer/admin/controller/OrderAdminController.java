package com.homefixer.admin.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.admin.dto.OrderWithUserWorkerDTO;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.service.OrderAdminService;
import com.homefixer.common.utils.ApiResponse;

@RestController
@RequestMapping("/admin/orders")
public class OrderAdminController {
    
    @Autowired
    private OrderAdminService orderAdminService;
    
    @GetMapping
    public ApiResponse<PageResult<OrderWithUserWorkerDTO>> getOrders(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<OrderWithUserWorkerDTO> result = orderAdminService.getOrders(page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get order list: " + e.getMessage());
        }
    }
    
    @GetMapping("/search")
    public ApiResponse<PageResult<OrderWithUserWorkerDTO>> searchOrders(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<OrderWithUserWorkerDTO> result = orderAdminService.searchOrders(keyword, page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to search orders: " + e.getMessage());
        }
    }
    
    @GetMapping("/state/{state}")
    public ApiResponse<PageResult<OrderWithUserWorkerDTO>> getOrdersByState(
            @PathVariable Integer state,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<OrderWithUserWorkerDTO> result = orderAdminService.getOrdersByState(state, page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get orders by state: " + e.getMessage());
        }
    }
    
    @GetMapping("/{orderId}")
    public ApiResponse<OrderWithUserWorkerDTO> getOrderDetail(@PathVariable Integer orderId) {
        try {
            OrderWithUserWorkerDTO order = orderAdminService.getOrderById(orderId);
            return ApiResponse.success(order);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get order detail: " + e.getMessage());
        }
    }
}
