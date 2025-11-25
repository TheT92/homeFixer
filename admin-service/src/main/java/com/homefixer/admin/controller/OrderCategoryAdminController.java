package com.homefixer.admin.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.admin.entity.OrderCategoryEntity;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.service.OrderCategoryAdminService;
import com.homefixer.common.utils.ApiResponse;

@RestController
@RequestMapping("/admin/categories")
public class OrderCategoryAdminController {
    
    @Autowired
    private OrderCategoryAdminService orderCategoryAdminService;
    
    @GetMapping
    public ApiResponse<PageResult<OrderCategoryEntity>> getCategories(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<OrderCategoryEntity> result = orderCategoryAdminService.getCategories(page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }
    
    @GetMapping("/search")
    public ApiResponse<PageResult<OrderCategoryEntity>> searchCategories(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<OrderCategoryEntity> result = orderCategoryAdminService.searchCategories(keyword, page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }
    
    @PostMapping
    public ApiResponse<OrderCategoryEntity> createCategory(@RequestBody CreateCategoryRequest request) {
        try {
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Category name is required");
            }
            
            OrderCategoryEntity category = orderCategoryAdminService.createCategory(request.getName().trim());
            return ApiResponse.success(category);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to create category: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> deleteCategory(@PathVariable Integer id) {
        try {
            boolean success = orderCategoryAdminService.deleteCategory(id);
            if (success) {
                return ApiResponse.success(true);
            } else {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Category not found");
            }
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to delete category: " + e.getMessage());
        }
    }
    
    @GetMapping("/{id}")
    public ApiResponse<OrderCategoryEntity> getCategoryById(@PathVariable Integer id) {
        try {
            OrderCategoryEntity category = orderCategoryAdminService.getCategoryById(id);
            if (category != null && !category.getDelFlag()) {
                return ApiResponse.success(category);
            } else {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Category not found");
            }
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get category: " + e.getMessage());
        }
    }
    
    // 内部类用于接收创建请求
    // Inner class for receiving creation request
    public static class CreateCategoryRequest {
        private String name;
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }
}
