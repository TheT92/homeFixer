package com.homefixer.common.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderCategory {
    private Integer id;
    private String name;
    private Boolean delFlag;
}
