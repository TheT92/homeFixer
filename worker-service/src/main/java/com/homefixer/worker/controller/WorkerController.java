package com.homefixer.worker.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.OrderCategory;
import com.homefixer.common.model.Worker;
import com.homefixer.common.dto.WorkerInfoDto;
import com.homefixer.common.dto.WorkerOrderDTO;
import com.homefixer.worker.service.WorkerService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@RestController
@RequestMapping("/worker")
public class WorkerController {
    @Autowired
    private WorkerService workerService;

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<String>> signUp(@RequestBody Worker worker) {
        ApiResponse<String> response = workerService.signUp(worker);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> login(@RequestBody Worker worker) {
        ApiResponse<String> response = workerService.login(worker);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/workerInfo")
    public ResponseEntity<ApiResponse<WorkerInfoDto>> getWorkerInfo(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<WorkerInfoDto> response = workerService.getWorkerInfo(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/workerInfo")
    public ResponseEntity<ApiResponse<String>> updateWorkerInfo(@RequestBody Worker worker,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = workerService.updateWorkerInfo(worker, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/online")
    public ResponseEntity<ApiResponse<String>> handleOnline(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = workerService.handleOnline(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/offline")
    public ResponseEntity<ApiResponse<String>> handleOffline(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = workerService.handleOffline(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/onlineState")
    public ResponseEntity<ApiResponse<Boolean>> getWorkerOnlineState(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<Boolean> response = workerService.getWorkerOnlineState(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    /**
     * 根据工人ID获取工人信息
     * 供其他服务调用
     * 
     * Get worker information by worker ID
     * For other services to call
     */
    @GetMapping("/{workerId}")
    public ResponseEntity<Worker> getWorkerById(@PathVariable("workerId") Integer workerId) {
        try {
            Worker worker = workerService.getWorkerById(workerId);
            if (worker != null) {
                return ResponseEntity.ok(worker);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // 工人修改自身技能类别
    // Worker modify own skill categories
    @PostMapping("/updateWorkerCategories")
    public ResponseEntity<ApiResponse<Boolean>> updateWorkerCategories(
            @RequestBody Map<String, Object> params,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<Boolean> response = workerService.updateWorkerCategories(params, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    // 修改密码
    // Change password
    @PostMapping("/changePassword")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @RequestHeader(value = "Authorization", required = true) String token,
            @RequestBody Map<String, Object> passwordData) {
        ApiResponse<String> response = workerService.changePassword(token, passwordData);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }
    
    /**
     * 获取所有在线工人信息
     * 供match-service调用，用于服务重启后的数据预热
     * 
     * Get all online worker information
     * For match-service to call, used for data warm-up after service restart
     */
    @GetMapping("/clientCall/onlineWorkers")
    public List<Worker> getOnlineWorkers() {
        ApiResponse<List<Worker>> response = workerService.getOnlineWorkers();
        if(response.getStatus() == HttpStatus.OK.value()) {
            return response.getData();
        } else {
            return new ArrayList<>();
        }
    }

    @GetMapping("/clientCall/{workerId}")
    public Worker clientGetWorkerById(@PathVariable("workerId") Integer workerId) {
        try {
            Worker worker = workerService.getWorkerById(workerId);
            return worker;
        } catch (Exception e) {
            return null;
        }
    }
    
    /**
     * 更新工人评分
     * 供其他服务调用
     * 
     * Update worker rating
     * For other services to call
     */
    @PostMapping("/updateRating")
    public Boolean updateWorkerRating(@RequestBody Map<String, Object> ratingData) {
        try {
            ApiResponse<Boolean> response = workerService.updateWorkerRating(ratingData);
            return response.getData() != null ? response.getData() : false;
        } catch (Exception e) {
            return false;
        }
    }
}
