package com.homefixer.user.feign;

import org.springframework.cloud.openfeign.FeignClient;

@FeignClient(name = "order-service") // 注意：这里是服务名
// Note: This is the service name
public interface OrderClient {

}
