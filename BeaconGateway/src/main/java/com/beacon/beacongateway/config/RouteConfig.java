package com.beacon.beacongateway.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.caffeine.CaffeineProxyManager;
import io.github.bucket4j.distributed.proxy.AsyncProxyManager;
import io.github.bucket4j.distributed.remote.RemoteBucketState;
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
    public RouteLocator routeLocator(RouteLocatorBuilder routeLocatorBuilder){
       return   routeLocatorBuilder.routes()
               .route(predicateSpec -> predicateSpec.
                       path("/beacon/api/v1/code/ws")
                       .filters(fn->fn.rewritePath(
                                       "/beacon/api/v1/code/ws","/beacon/api/v1/code/ws")
                               .tokenRelay()
                               .addRequestHeader("X-API-REQUEST_TIME",
                                       String.valueOf(LocalDateTime.now()))
                               .addResponseHeader("X-API-RESPONSE_TIME",
                                       String.valueOf(LocalDateTime.now()))
                       ).uri("lb:ws://CODESERVICE")
               )
                .route(predicateSpec -> predicateSpec.
                                path("/beacon/api/v1/code/**").
                                filters(fn->fn.rewritePath(
                                        "/beacon/api/v1/code/(<?segment>.*)","/${segment}")
                                        .tokenRelay()
                                        .addRequestHeader("API-VERSION","1.0")
                                        .addRequestHeader("X-API-REQUEST_TIME",
                                                String.valueOf(LocalDateTime.now()))
                                        .addResponseHeader("X-API-RESPONSE_TIME",

                                        String.valueOf(LocalDateTime.now()))
                                )
                        .uri("lb://CODESERVICE")
                )
               .route(predicateSpec -> predicateSpec
                       .path("/beacon/api/v1/ai/**")
                       .filters(fn -> fn
                               .addRequestHeader(
                                       "X-API-REQUEST_TIME",
                                       String.valueOf(LocalDateTime.now())
                               )
                       )
                       .uri("https://beacon-ai-service.onrender.com")
               ).route(predicateSpec -> predicateSpec
                       .path("/beacon/api/v1/ai/**")
                       .filters(fn -> fn
                               // CRUCIAL: Strip the prefix so the AI service receives "/teacher/wakeup"
                               .rewritePath("/beacon/api/v1/ai/(<?segment>.*)", "/${segment}")
                               .tokenRelay() // Ensure token details pass through safely if needed later
                               .addRequestHeader("X-API-REQUEST_TIME", String.valueOf(LocalDateTime.now()))
                       )
                       .uri("https://beacon-ai-service.onrender.com")
               )
               .route(predicateSpec -> predicateSpec.
                       path("/beacon/api/v1/user/**").
                       filters(fn->fn.rewritePath(
                                       "/beacon/api/v1/user/(<?segment>.*)","/${segment}")
                               .tokenRelay()
                               .addRequestHeader("API-VERSION","1.0")
                               .addRequestHeader("X-API-REQUEST_TIME",
                                       String.valueOf(LocalDateTime.now()))
                               .addResponseHeader("X-API-RESPONSE_TIME",

                                       String.valueOf(LocalDateTime.now()))
                       )
                       .uri("lb://USERSERVICE")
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

}
