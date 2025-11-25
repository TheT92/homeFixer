package com.homefixer.gateway.component;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.homefixer.common.utils.Constants;
import com.homefixer.common.utils.JwtUtils;
import io.jsonwebtoken.Claims;

@Component
public class JwtAuthGatewayFilterFactory extends AbstractGatewayFilterFactory<JwtAuthGatewayFilterFactory.Config> {
    public static class Config {}
    public JwtAuthGatewayFilterFactory() {
        super(Config.class);
    }
    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            String path = exchange.getRequest().getURI().getPath();
            if (Constants.PUBLIC_APIS.contains(path)) {
                return chain.filter(exchange);
            }
            if(path.startsWith("/images")) {
                return chain.filter(exchange);
            }
            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                exchange.getResponse().getHeaders().add("Content-Type", "application/json;charset=UTF-8");
                byte[] bytes = "{\"error\":\"Missing or invalid Authorization header\"}".getBytes();
                return exchange.getResponse().writeWith(org.springframework.core.io.buffer.DataBufferUtils.readInputStream(() -> new java.io.ByteArrayInputStream(bytes), exchange.getResponse().bufferFactory(), bytes.length));
            }
            try {
                String token = authHeader.substring(7);
                Claims claims = JwtUtils.validateToken(token);
                String userId = claims.getSubject();
                exchange = exchange.mutate()
                        .request(exchange.getRequest().mutate().header("X-User-ID", userId).build())
                        .build();
            } catch (Exception e) {
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                exchange.getResponse().getHeaders().add("Content-Type", "application/json;charset=UTF-8");
                byte[] bytes = ("{\"error\":\"Invalid or expired token\"}").getBytes();
                return exchange.getResponse().writeWith(org.springframework.core.io.buffer.DataBufferUtils.readInputStream(() -> new java.io.ByteArrayInputStream(bytes), exchange.getResponse().bufferFactory(), bytes.length));
            }
            return chain.filter(exchange);
        };
    }
} 