package com.homefixer.common.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkerOrderDTO {
    
    private Integer id;
    private UUID uuid;
    private String title;
    private String description;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String visitDate;
    private String visitTime;
    private Integer state;
    private String stateText;
    private Instant createTime;
}


