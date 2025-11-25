package com.homefixer.common.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.util.Date;

public class JwtUtils {
    // 生成一个随机密钥（推荐在项目启动时加载固定密钥）
    // Generate a random secret key (recommended to load a fixed key at project startup)
    private static final SecretKey SECRET_KEY = Keys.hmacShaKeyFor("QWERTYASDFGHZXCVBNMPOIULKJ1236547890abcdefghijklmnopqrstuvwxyz!@#$%^&*()".getBytes(StandardCharsets.UTF_8));
    
    // Token 有效期：12小时
    // Token validity period: 12 hours
    private static final long EXPIRATION_TIME = 12 * 60 * 60 * 1000;

    /**
     * 生成 JWT Token
     */
    public static String generateToken(String userId, String role) {
        return Jwts.builder()
                .claim("role", role) // 设置角色
                // Set role
                .setSubject(userId) // 设置主题，一般是用户 ID
                // Set subject, usually user ID
                .setIssuedAt(new Date()) // 签发时间
                // Issue time
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME)) // 过期时间
                // Expiration time
                .signWith(SECRET_KEY) // 使用密钥签名
                // Sign with secret key
                .compact();
    }

    /**
     * 验证并解析 Token
     */
    public static Claims validateToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY) // 设置用于验证的密钥
                // Set signing key for verification
                .build()
                .parseClaimsJws(token) // 解析 Token
                // Parse Token
                .getBody(); // 获取 Claims
                // Get Claims
    }

    /**
     * 从 Token 中获取用户 ID
     */
    public static Integer getUserIdFromToken(String token) {
        String processedToken = token.replaceFirst("^Bearer\\s+", "");
        Claims claims = validateToken(processedToken);
        try {
            return Integer.parseInt(claims.getSubject());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(Constants.ERROR_MSG_INVALID_TOKEN);
        }
    }

    public static String getUserRoleFromToken(String token) {
        String processedToken = token.replaceFirst("^Bearer\\s+", "");
        Claims claims = validateToken(processedToken);
        try {
            return claims.get("role", String.class);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(Constants.ERROR_MSG_INVALID_TOKEN);
        }
    }


    
}
