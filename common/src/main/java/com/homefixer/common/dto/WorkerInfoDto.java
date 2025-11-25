package com.homefixer.common.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkerInfoDto {
    private String firstName;
    private String lastName;
    private String email;
    private String categories;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Double averageRating;
    private Boolean isBlocked;
}
