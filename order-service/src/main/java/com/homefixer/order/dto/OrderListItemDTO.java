package com.homefixer.order.dto;

import java.time.Instant;

public interface OrderListItemDTO {
    Integer getId();
    String getUuid();
    Integer getUserId();
    String getTitle();
    String getVisitDate();
    String getDescription();
    Instant getCreateTime();
    Instant getCompleteTime();
    Integer getState();
}
