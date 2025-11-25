package com.homefixer.common.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserAddressDto {
    private Integer id;
    private String name;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
}
