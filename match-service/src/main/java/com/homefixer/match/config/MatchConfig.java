package com.homefixer.match.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Data;

/**
 * 匹配服务配置类
 * 用于管理匹配算法的各种参数
 * 
 * Match service configuration class
 * Used to manage various parameters of the matching algorithm
 */
@Component
@ConfigurationProperties(prefix = "match")
@Data
public class MatchConfig {
    
    /**
     * 初始匹配半径（米）
     * 
     * Initial matching radius (meters)
     */
    private double initialRadius = 5000.0;
    
    /**
     * 最大匹配半径（米）
     * 
     * Maximum matching radius (meters)
     */
    private double maxRadius = 30000.0;
    
    /**
     * 半径扩展步长（米）
     * 
     * Radius expansion step (meters)
     */
    private double expansionStep = 5000.0;
    
    /**
     * 最大扩展尝试次数
     * 
     * Maximum expansion attempts
     */
    private int maxExpansionAttempts = 5;
    
    /**
     * 匹配超时时间（毫秒）
     * 
     * Matching timeout (milliseconds)
     */
    private long matchTimeout = 30000;
    
    /**
     * 是否启用渐进式匹配
     * 
     * Whether to enable progressive matching
     */
    private boolean progressiveMatching = true;
    
    /**
     * 是否记录匹配统计
     * 
     * Whether to record matching statistics
     */
    private boolean recordStats = true;
    
    /**
     * 统计数据保存时间（天）
     * 
     * Statistics retention period (days)
     */
    private int statsRetentionDays = 7;
}
