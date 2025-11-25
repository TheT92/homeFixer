package com.homefixer.match;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.scheduling.annotation.EnableScheduling;

// @EnableFeignClients 用于启用 Feign 客户端功能，使得开发者可以方便地声明和调用 RESTful 服务，而无需手动编写 HTTP 请求代码
// @EnableFeignClients is used to enable Feign client functionality, allowing developers to easily declare and call RESTful services without manually writing HTTP request code
@EnableFeignClients(basePackages = "com.homefixer.match.feign")
@EnableScheduling // 启用定时任务
// Enable scheduled tasks
@SpringBootApplication(scanBasePackages = {"com.homefixer.match", "com.homefixer.common"})
public class MatchServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(MatchServiceApplication.class, args);
    }
}
