package com.homefixer.admin.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.entity.UserEntity;
import com.homefixer.admin.service.UserAdminService;
import com.homefixer.common.model.User;
import com.homefixer.common.utils.ApiResponse;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/admin")
public class UserAdminController {

    @Autowired
    private UserAdminService userAdminService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> login(@RequestBody User user) {
        ApiResponse<String> response = userAdminService.login(user);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/users")
    public ApiResponse<PageResult<UserEntity>> getUsers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<UserEntity> result = userAdminService.getUsers(page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }

    @GetMapping("/users/{userId}")
    public ApiResponse<UserEntity> getUserDetail(@PathVariable Integer userId) {
        try {
            UserEntity user = userAdminService.getUserById(userId);
            if (user == null) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found");
            }
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get user detail: " + e.getMessage());
        }
    }

    @GetMapping("/users/search")
    public ApiResponse<PageResult<UserEntity>> searchUsers(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<UserEntity> result = userAdminService.searchUsers(keyword, page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }

    // 获取仪表板数据
    // Get dashboard data
    @GetMapping("/dashboard")
    public ApiResponse<Map<String, Object>> getDashboardData() {
        try {
            Map<String, Object> result = userAdminService.getDashboardData();
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }
}
