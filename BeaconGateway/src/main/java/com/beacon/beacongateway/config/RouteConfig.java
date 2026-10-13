package com.beacon.beacongateway.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.security.oauth2.client.InMemoryOAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.ReactiveOAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Duration;
import java.time.LocalDateTime;

@Configuration
@RequiredArgsConstructor
public class RouteConfig {
    private final ReactiveOAuth2AuthorizedClientService authorizedClientService;
    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder routeLocatorBuilder) {
        return routeLocatorBuilder.routes()
                // 1. CODE SERVICE WEBSOCKETS
                .route(predicateSpec -> predicateSpec
                        .order(-1)
                        .path("/beacon/api/v1/code/ws")
                        .filters(fn -> fn
                                .filter((exchange, chain) -> {
                                    System.out.println(
                                            "WS ROUTE MATCHED: " +
                                                    exchange.getRequest().getURI()
                                    );

                                    System.out.println(
                                            "WS UPGRADE: " +
                                                    exchange.getRequest()
                                                            .getHeaders().getUpgrade()
                                    );

                                    System.out.println(
                                            "WS PROBLEM ID: " +
                                                    exchange.getRequest()
                                                            .getQueryParams().getFirst("problemId")
                                    );

                                    return chain.filter(exchange)
                                            .doOnError(error ->
                                                    System.err.println(
                                                            "WS ROUTE ERROR: " + error.getMessage()
                                                    )
                                            );
                                })
                                .tokenRelay()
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


                // 3. AI SERVICE REST APIs
                .route("ai-service", r -> r
                        .path("/beacon/api/v1/ai/**")
                        .filters(f -> f
                                .rewritePath(
                                        "/beacon/api/v1/ai/(?<segment>.*)",
                                        "/${segment}"
                                )
                                .tokenRelay()
                                .addRequestHeader(
                                        "X-API-REQUEST_TIME",
                                        String.valueOf(LocalDateTime.now())
                                )
                        )
                        .uri("lb://AISERVICE")
                )

                // 4. USER SERVICE REST APIs
                .route("user-service", r -> r
                        .path("/beacon/api/v1/user/**")
                        .filters(f -> f
                                .rewritePath(
                                        "/beacon/api/v1/user/(?<segment>.*)",
                                        "/${segment}"
                                )
                                .tokenRelay()
                                .addRequestHeader("API-VERSION", "1.0")
                                .addRequestHeader(
                                        "X-API-REQUEST_TIME",
                                        String.valueOf(LocalDateTime.now())
                                )
                                .addResponseHeader(
                                        "X-API-RESPONSE_TIME",
                                        String.valueOf(LocalDateTime.now())
                                )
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
};