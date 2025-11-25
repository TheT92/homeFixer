package com.homefixer.common.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Worker {
    private Integer id;
    private UUID uuid;
    private String password;
    private String firstName;
    private String lastName;
    private String email;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String categories;
    private Boolean delFlag; // 0 not deleted, 1 deleted
    private Instant createTime;
    private Boolean isBlocked;
}
