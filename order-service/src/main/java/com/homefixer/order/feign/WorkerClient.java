package com.homefixer.order.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.homefixer.common.model.Worker;

import java.util.Map;

@FeignClient(name = "worker-service")
public interface WorkerClient {
    
    /**
     * 根据订单ID获取工人信息
     */
    @GetMapping("/worker/clientCall/{workerId}")
    Worker clientGetWorkerById(@PathVariable("workerId") Integer workerId);
    
    /**
     * 更新工人评分
     */
    @PostMapping("/worker/updateRating")
    Boolean updateWorkerRating(@RequestBody Map<String, Object> ratingData);
}


