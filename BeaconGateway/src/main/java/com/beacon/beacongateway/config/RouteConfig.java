package com.beacon.beacongateway.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;
import java.time.LocalDateTime;

@Configuration
@RequiredArgsConstructor
public class RouteConfig {

    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder routeLocatorBuilder) {
        return routeLocatorBuilder.routes()
                // 1. CODE SERVICE WEBSOCKETS
                .route(predicateSpec -> predicateSpec
                        .order(-1)
                        .path("/beacon/api/v1/code/ws")
                        .filters(fn -> fn
                                // REMOVED rewritePath! Let the full path pass down to Tomcat cleanly
                                .tokenRelay()
                                .addRequestHeader("X-API-REQUEST_TIME", String.valueOf(LocalDateTime.now()))
                                .addResponseHeader("X-API-RESPONSE_TIME", String.valueOf(LocalDateTime.now()))
                        )
                        .uri("lb:ws://CODESERVICE")
                )

                // 2. CODE SERVICE REST APIs
                .route(predicateSpec -> predicateSpec
                        .path("/beacon/api/v1/code/**")
                        .filters(fn -> fn
                                // REMOVED rewritePath! Matches Tomcat's context-path requirements perfectly
                                .tokenRelay()
                                .addRequestHeader("API-VERSION", "1.0")
                                .addRequestHeader("X-API-REQUEST_TIME", String.valueOf(LocalDateTime.now()))
                                .addResponseHeader("X-API-RESPONSE_TIME", String.valueOf(LocalDateTime.now()))
                        )
                        .uri("lb://CODESERVICE") // Dynamic lookup using Eureka Service Discovery
                )

                // 3. AI SERVICE REST APIs (Keep your rewrite pattern here if AI service has no context path)
                .route(predicateSpec -> predicateSpec
                        .path("/beacon/api/v1/ai/**")
                        .filters(fn -> fn
                                .rewritePath("/beacon/api/v1/ai/(?<segment>.*)", "/${segment}")
                                .tokenRelay()
                                .addRequestHeader("X-API-REQUEST_TIME", String.valueOf(LocalDateTime.now()))
                        )
                        .uri("https://beacon-ai-service.onrender.com")
                )

                // 4. USER SERVICE REST APIs (Keep your rewrite pattern here if User service has no context path)
                .route(predicateSpec -> predicateSpec
                        .path("/beacon/api/v1/user/**")
                        .filters(fn -> fn
                                .rewritePath("/beacon/api/v1/user/(?<segment>.*)", "/${segment}")
                                .tokenRelay()
                                .addRequestHeader("API-VERSION", "1.0")
                                .addRequestHeader("X-API-REQUEST_TIME", String.valueOf(LocalDateTime.now()))
                                .addResponseHeader("X-API-RESPONSE_TIME", String.valueOf(LocalDateTime.now()))
                        )
                        .uri("https://beacon-h915.onrender.com")
                )
                .build();
    }

    @Bean
    public Cache<String, Bucket> rateLimitCache() {
        return Caffeine.newBuilder()
                .maximumSize(10_000)
                .expireAfterAccess(Duration.ofMinutes(10))
                .build();
    }
};