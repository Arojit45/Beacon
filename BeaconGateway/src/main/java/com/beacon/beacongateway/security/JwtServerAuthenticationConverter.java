package com.beacon.beacongateway.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.server.authentication.ServerAuthenticationConverter;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class JwtServerAuthenticationConverter implements ServerAuthenticationConverter {
    private final JwtService jwtService;
    private final static String BEARER = "Bearer";
    @Override
    public Mono<Authentication> convert(ServerWebExchange exchange) {
        return Mono.from(Mono.justOrEmpty(exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION))
                .filter(header -> header.startsWith(BEARER)).map(token->new JwtToken(token,createUserDeatils(token))));
    }
    private UserDetails userDetails(String token){
        String user = jwtService.ExtractUsername(token);
        return User.builder().username(user)
                .authorities(createAuthorized(token))
                .password("")
                .build();
    }
    private List<SimpleGrantedAuthority> createAuthorized(String token){
        return jwtService.ExtractRole(token).stream().map(role->"ROLE_"+role)
                .map(SimpleGrantedAuthority::new).toList();
    }
}
