package com.homefixer.common.model;

import java.math.BigDecimal;
import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserAddress {
    private Integer id;
    private Integer userId;
    private String name;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Boolean delFlag;
    private Instant createTime;
}
