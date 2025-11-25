package com.homefixer.worker.feign;

import java.util.List;
import java.util.Map;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import com.homefixer.common.dto.WorkerOrderDTO;
import com.homefixer.common.model.Order;

@FeignClient(name = "order-service")
public interface OrderClient {
}


