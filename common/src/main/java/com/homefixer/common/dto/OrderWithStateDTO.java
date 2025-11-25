package com.homefixer.common.dto;

import java.time.Instant;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
public class OrderWithStateDTO {
    private Integer id;
    private UUID uuid;
    private Integer userId;
    private String title;
    private String description;
    private Integer state;
    private Instant createTime;
    private Instant completeTime;
}
