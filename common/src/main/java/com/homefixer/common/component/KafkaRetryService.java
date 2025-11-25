package com.homefixer.common.component;

import java.util.concurrent.BlockingQueue;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import com.homefixer.common.model.FailedKafkaTask;
import com.homefixer.common.utils.Constants;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class KafkaRetryService {
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    private final BlockingQueue<FailedKafkaTask> retryQueue = new LinkedBlockingQueue<>();

    @PostConstruct
    public void startRetryWorker() {
        Executors.newSingleThreadExecutor().submit(() -> {
            while (true) {
                FailedKafkaTask task = retryQueue.take();
                try {
                    kafkaTemplate.send(task.getTopic(), task.getKey(), task.getPayload()).get();
                    log.info("Retry Kafka send success for key {}", task.getKey());
                } catch (Exception e) {
                    if (task.getRetryCount() < Constants.KAFKA_MAX_RESEND_COUNT) {
                        task.setRetryCount(task.getRetryCount() + 1);
                        retryQueue.put(task); // 继续重试
                        // Continue retry
                        Thread.sleep(1000L * (task.getRetryCount() + 1));
                    } else {
                        log.error("Retry Kafka send permanently failed for key {}", task.getKey());
                        // 可写入数据库或报警
                        // Can write to database or send alert
                    }
                }
            }
        });
    }

    public void addRetryTask(String topic, String key, Object payload) {
        retryQueue.add(new FailedKafkaTask(topic, key, payload, 0));
    }
}

