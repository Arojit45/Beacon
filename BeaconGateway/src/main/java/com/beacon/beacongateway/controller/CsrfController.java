package com.beacon.beacongateway.controller;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
public class CsrfController {
    @GetMapping("/beacon/api/auth/csrf")
    public Mono<Map<String, String>> csrf(ServerWebExchange exchange) {
        Mono<CsrfToken> tokenMono =
                exchange.getAttribute(CsrfToken.class.getName());
        if (tokenMono == null) return Mono.error(new IllegalStateException("CSRF token unavailable"));
        return tokenMono.map(token ->
                Map.of("token", token.getToken())
        );
    }
}
