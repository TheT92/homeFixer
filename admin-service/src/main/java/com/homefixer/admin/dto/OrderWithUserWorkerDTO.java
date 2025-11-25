package com.homefixer.admin.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderWithUserWorkerDTO {
    private Integer id;
    private UUID uuid;
    private Integer userId;
    private Integer workerId;
    private Integer state;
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
    private String blackList;
    private String comment;
    private Integer rating;
    private List<String> images;
    
    // 用户姓名
    // User name
    private String userFirstName;
    private String userLastName;
    private String userFullName;
    
    // 工人姓名
    // Worker name
    private String workerFirstName;
    private String workerLastName;
    private String workerFullName;
}


