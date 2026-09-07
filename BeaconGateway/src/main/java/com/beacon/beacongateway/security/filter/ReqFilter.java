package com.beacon.beacongateway.security.filter;

import com.beacon.beacongateway.security.SecurityConfig;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Configuration
public class ReqFilter implements GlobalFilter {
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        return ReactiveSecurityContextHolder.getContext().map(SecurityContext::getAuthentication)
                .flatMap(res->{
                    String Username = res.getName();
                    System.out.println(Username);
                    Object user = res.getPrincipal();
                    System.out.println("Name........."+res.getPrincipal());
                    return chain.filter(exchange);
                }).switchIfEmpty(chain.filter(exchange));
    }

}
