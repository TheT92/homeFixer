package com.homefixer.match.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.homefixer.common.model.Worker;
import java.util.List;

@FeignClient(name = "worker-service")
public interface WorkerClient {
    
    /**
     * 根据工人ID获取工人详细信息
     * 
     * Get worker detailed information by worker ID
     */
    @GetMapping("/worker/{workerId}")
    Worker getWorkerById(@PathVariable("workerId") Integer workerId);
    
    /**
     * 获取所有在线工人信息
     * 用于服务重启后的数据预热
     * 
     * Get all online worker information
     * Used for data warm-up after service restart
     */
    @GetMapping("/worker/clientCall/onlineWorkers")
    List<Worker> getOnlineWorkers();
}

