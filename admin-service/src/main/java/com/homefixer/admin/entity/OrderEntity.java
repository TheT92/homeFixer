package com.homefixer.admin.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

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
    private String description;
    private LocalDate visitDate;
    private String categories;
    private String address;
    private String houseNumber;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Instant createTime;
    private Instant completeTime;
    private Boolean delFlag;
    private String blackList;
    private String comment;
    private Integer rating;
}