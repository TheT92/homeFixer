package com.homefixer.common.model;

import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderListItem {
    private Integer id;
    private String uuid;
    private String title;
    private String visitDate;
    private String description;
    private Instant createTime;
    private Instant completeTime;
    private Integer state;
    private String stateText;
}
