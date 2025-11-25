package com.homefixer.order.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.order.service.OrderTimeoutService;

import lombok.extern.slf4j.Slf4j;

/**
 * Order timeout management controller
 * Provides API interfaces for manually triggering timeout order checks
 */
@Slf4j
@RestController
@RequestMapping("/api/order/timeout")
public class OrderTimeoutController {

    @Autowired
    private OrderTimeoutService orderTimeoutService;

    /**
     * Get timeout order check configuration information
     * 
     * @return Configuration information
     */
    @GetMapping("/config")
    public ResponseEntity<String> getTimeoutConfig() {
        try {
            String configInfo = orderTimeoutService.getConfigurationInfo();
            return ResponseEntity.ok(configInfo);
        } catch (Exception e) {
            log.error("Error occurred while getting timeout order check configuration: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body("Failed to get configuration information: " + e.getMessage());
        }
    }

    /**
     * Manually trigger timeout order check
     * Used for manual processing in testing or emergency situations
     * 
     * @return Operation result
     */
    @PostMapping("/check")
    public ResponseEntity<String> manualCheckTimeoutOrders() {
        try {
            log.info("Received manual timeout order check trigger request");
            orderTimeoutService.manualCheckTimeoutOrders();
            return ResponseEntity.ok("Timeout order check has been manually triggered");
        } catch (Exception e) {
            log.error("Error occurred while manually triggering timeout order check: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body("Failed to trigger timeout order check: " + e.getMessage());
        }
    }
}
