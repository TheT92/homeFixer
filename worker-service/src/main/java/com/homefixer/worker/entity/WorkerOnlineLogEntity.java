package com.homefixer.worker.entity;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// 记录工人上下线的历史
// Record worker online/offline history
@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "t_worker_online_log")
public class WorkerOnlineLogEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer workerId;

    @Column(columnDefinition = "TIMESTAMP")
    @CreationTimestamp
    private Instant onlineTime;

    @Column(columnDefinition = "TIMESTAMP")
    private Instant offlineTime;

    @Column(columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean isOnline;

    private Long duration;

    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 1")
    private Boolean isActive;

    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean delFlag;
}
