package com.homefixer.admin.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "t_worker")
public class WorkerEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    @Column(columnDefinition = "BINARY(16)")
    private UUID uuid;
    
    private String password;
    
    @Column(name = "first_name")
    private String firstName;
    
    @Column(name = "last_name")
    private String lastName;
    
    @Column(unique = true)
    private String email;
    
    private String address;
    private String houseNumber;
    
    @Column(precision = 10, scale = 8)
    private BigDecimal latitude;
    
    @Column(precision = 11, scale = 8)
    private BigDecimal longitude;
    
    private String categories;
    
    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean delFlag;
    
    @Column(columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private Instant createTime;
    
    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean isBlocked;
    
    private Instant blockUntil;
    
    // 计算属性 - 用户名
    // Computed property - username
    @Transient
    public String getUsername() {
        if (firstName != null && lastName != null) {
            return firstName + " " + lastName;
        } else if (firstName != null) {
            return firstName;
        } else if (lastName != null) {
            return lastName;
        } else {
            return email;
        }
    }
    
    // 计算属性 - 全名
    // Computed property - full name
    @Transient
    public String getFullName() {
        if (firstName != null && lastName != null) {
            return firstName + " " + lastName;
        } else if (firstName != null) {
            return firstName;
        } else if (lastName != null) {
            return lastName;
        } else {
            return "Unknown";
        }
    }
    
    // 计算属性 - 技能列表
    // Computed property - skills list
    @Transient
    public List<String> getSkills() {
        if (categories != null && !categories.isEmpty()) {
            return Arrays.asList(categories.split(","));
        }
        return Arrays.asList();
    }
    
    // 计算属性 - 加入时间（兼容前端）
    // Computed property - join time (compatible with frontend)
    @Transient
    public String getJoinedAt() {
        return createTime != null ? createTime.toString() : null;
    }
    
    // 计算属性 - 状态（基于isBlocked）
    // Computed property - status (based on isBlocked)
    @Transient
    public String getStatus() {
        return isBlocked != null && isBlocked ? "BLOCKED" : "ACTIVE";
    }
}

