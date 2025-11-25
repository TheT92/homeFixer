package com.homefixer.worker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@EnableFeignClients(basePackages = "com.homefixer.worker.feign")
@SpringBootApplication(scanBasePackages = {"com.homefixer.worker", "com.homefixer.common"})
// @ComponentScan(basePackages = {"com.homefixer.auth"})  // 确保扫描包含 SecurityConfig 的包
// @ComponentScan(basePackages = {"com.homefixer.auth"})  // Ensure scanning includes SecurityConfig package
public class WorkerServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(WorkerServiceApplication.class, args);
    }
}
