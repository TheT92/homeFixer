package com.homefixer.common.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

import java.util.Date;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    private Integer id;
    private UUID uuid;
    private Integer userId;
    private Integer workerId; // 工人ID
    // Worker ID
    private Integer state; // 订单状态
    // Order state
    private String title;
    private String description;
    private LocalDate visitDate;
    private Instant createTime;
    private Instant completeTime;
    private String categories;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Boolean delFlag;
    private String stateText;
    private List<OrderStateLog> stateLogs;
    private Worker worker; // 工人信息
    // Worker information
    private String blackList; // 拒绝过该订单的工人ID列表，用逗号分隔
    // List of worker IDs who rejected this order, separated by commas
    private String categoryText;
    private String comment;
    private Integer rating;
    private List<String> images;
}


