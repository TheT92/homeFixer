package com.homefixer.order.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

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

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "t_order")
public class OrderEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(columnDefinition = "BINARY(16)")
    private UUID uuid;
    private Integer userId;
    private Integer workerId;
    private Integer state;
    private String title;
    @Column(columnDefinition = "VARCHAR(600)")
    private String description;
    @Column(columnDefinition = "DATE")
    private LocalDate visitDate;
    private String categories;
    private String address;
    private String houseNumber;
    @Column(precision = 10, scale = 8)
    private BigDecimal latitude;
    @Column(precision = 11, scale = 8)
    private BigDecimal longitude;
    @Column(columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @CreationTimestamp
    private Instant createTime;
    @Column(columnDefinition = "TIMESTAMP")
    private Instant completeTime;
    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean delFlag;
    // 拒绝过该订单的工人的id
    private String blackList;
    @Column(columnDefinition = "VARCHAR(600)")
    private String comment;
    private Integer rating;
}