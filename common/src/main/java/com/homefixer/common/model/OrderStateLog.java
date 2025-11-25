package com.homefixer.common.model;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderStateLog {
    private Integer id;
    private Integer orderId;
    private Instant createTime;
    private Integer orderState;
    private String orderStateText;
    private String description; // 状态变更描述
    // State change description
}
