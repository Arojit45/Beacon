package com.beacon.beacongateway.security.utils;

import com.beacon.beacongateway.security.Exception.JwtAuthenticationException;
import com.beacon.beacongateway.security.Service.JwtService;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.ReactiveAuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationManger implements ReactiveAuthenticationManager {
    private final JwtService jwtService;
    @Override
    public Mono<Authentication> authenticate(Authentication authentication) {
       return Mono.just(authentication).cast(JwtToken.class).filter(
                jwtToken -> jwtService.isTokenValid(token))
                .map(jwtToken -> jwtToken.withAuthenticated(true))
                .switchIfEmpty(Mono.error(new JwtAuthenticationException("Invalid Token")));
    }
}
