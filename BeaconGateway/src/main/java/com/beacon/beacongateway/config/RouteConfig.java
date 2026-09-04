package com.beacon.beacongateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class RouteConfig {
    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder routeLocatorBuilder){
       return   routeLocatorBuilder.routes()
                .route(predicateSpec -> predicateSpec.
                                path("/beacon/api/v1/codeService/**").
                                filters(fn->fn.rewritePath(
                                        "/beacon/api/v1/codeService/<?segment>.*","/${segment}")
                                        .addRequestHeader("X-API-REQUEST_TIME",
                                                String.valueOf(LocalDateTime.now()))
                                        .addResponseHeader("X-API-REQUEST_TIME",
                                        String.valueOf(LocalDateTime.now())))
                                        .uri("lb://CODESERVICE")
                )
               .build();
    }
}
