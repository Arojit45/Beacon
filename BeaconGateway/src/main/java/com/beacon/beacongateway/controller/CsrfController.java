package com.beacon.beacongateway.controller;

import org.springframework.security.web.server.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.Map;

@RestController
public class CsrfController {
    @GetMapping("/beacon/api/auth/csrf")
    public Mono<Map<String, String>> csrf(ServerWebExchange exchange) {
        return exchange.getAttributeOrDefault(CsrfToken.class.getName(), Mono.<CsrfToken>empty())
                .doOnNext(token -> {
                    exchange.getResponse().getHeaders().add("X-XSRF-TOKEN", token.getToken());
                }).map(token -> Collections.singletonMap("token", token.getToken()));
    }
}
