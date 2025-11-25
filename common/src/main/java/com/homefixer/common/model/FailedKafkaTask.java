package com.homefixer.common.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class FailedKafkaTask {
    private String topic;
    private String key;
    private Object payload;
    private int retryCount;
}

