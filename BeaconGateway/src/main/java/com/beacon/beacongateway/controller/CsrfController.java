package com.beacon.beacongateway.controller;

import org.springframework.security.web.server.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
public class CsrfController {

    @GetMapping("/beacon/api/auth/csrf")
    public Mono<Map<String, String>> csrf(ServerWebExchange exchange) {
        // Fetch the existing CsrfToken Mono from the exchange attributes
        Mono<CsrfToken> csrfTokenMono = exchange.getAttribute(CsrfToken.class.getName());

        if (csrfTokenMono == null) {
            return Mono.just(Map.of("error", "CSRF is not enabled or properly configured"));
        }

        // Defer to Spring Security's Mono to resolve the actual token string
        return csrfTokenMono.map(token -> Map.of(
                "token", token.getToken(),
                "headerName", token.getHeaderName()
        ));
    }
}
