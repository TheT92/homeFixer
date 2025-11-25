package com.homefixer.admin.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.entity.WorkerEntity;
import com.homefixer.admin.service.WorkerAdminService;
import com.homefixer.common.utils.ApiResponse;

@RestController
@RequestMapping("/admin")
public class WorkerAdminController {

    @Autowired
    private WorkerAdminService workerAdminService;

    @GetMapping("/workers")
    public ApiResponse<PageResult<WorkerEntity>> getWorkers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<WorkerEntity> result = workerAdminService.getWorkers(page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }

    @GetMapping("/workers/{workerId}")
    public ApiResponse<WorkerEntity> getWorkerDetail(@PathVariable Integer workerId) {
        try {
            WorkerEntity worker = workerAdminService.getWorkerById(workerId);
            if (worker == null) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Worker not found");
            }
            return ApiResponse.success(worker);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to get worker detail: " + e.getMessage());
        }
    }

    @GetMapping("/workers/search")
    public ApiResponse<PageResult<WorkerEntity>> searchWorkers(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            PageResult<WorkerEntity> result = workerAdminService.searchWorkers(keyword, page, size);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), e.getMessage());
        }
    }

    @PostMapping("/workers/{workerId}/block")
    public ApiResponse<String> blockWorker(@PathVariable Integer workerId, @RequestBody BlockWorkerRequest request) {
        try {
            workerAdminService.blockWorker(workerId, request.getBlockUntil());
            return ApiResponse.success("Worker blocked successfully");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to block worker: " + e.getMessage());
        }
    }

    @PostMapping("/workers/{workerId}/unblock")
    public ApiResponse<String> unblockWorker(@PathVariable Integer workerId) {
        try {
            workerAdminService.unblockWorker(workerId);
            return ApiResponse.success("Worker unblocked successfully");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to unblock worker: " + e.getMessage());
        }
    }

    // 内部类用于接收封禁请求
    // Inner class for receiving block request
    public static class BlockWorkerRequest {
        private String blockUntil;

        public String getBlockUntil() {
            return blockUntil;
        }

        public void setBlockUntil(String blockUntil) {
            this.blockUntil = blockUntil;
        }
    }
}
