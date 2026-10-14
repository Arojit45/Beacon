package com.beacon.beacongateway.controller;

import com.beacon.beacongateway.dto.UserInfoDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
@RequestMapping("/beacon/api/v1/auth")
public class GatewayController {

    @Value("${app.secur_key}")
    String secretKey;


    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal OAuth2User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(user.getAttribute("name"));
    }
    @PostMapping("/process-expired-tokens")
    public ResponseEntity<String> runTask(@RequestHeader("X-API-KEY") String incomingKey) {
        if (!secretKey.equals(incomingKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Secret Token");
        }
        // Execute your heavy cron logic here securely
        return ResponseEntity.ok("Cron execution successful");
    }

    @GetMapping("/csrf")
    public Mono<Map<String, String>> csrf(ServerWebExchange exchange) {
        Mono<CsrfToken> tokenMono =
                exchange.getAttribute(CsrfToken.class.getName());
        if (tokenMono == null) return Mono.error(new IllegalStateException("CSRF token unavailable"));
        return tokenMono.map(token ->
                Map.of("token", token.getToken())
        );
    }
}