package com.beacon.beacongateway.security;

import com.beacon.beacongateway.security.filter.ReqFilter;
import com.beacon.beacongateway.security.utils.PathConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.authentication.RedirectServerAuthenticationSuccessHandler;
import org.springframework.security.web.server.savedrequest.NoOpServerRequestCache;
import org.springframework.security.web.server.savedrequest.ServerRequestCache;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebFluxSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    @Value("${app.frontend-url}")
    private String url;
    private final PathConfig pathConfig;
    private final ReqFilter reqFilter;
    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity Http){
        return Http.csrf(ServerHttpSecurity.CsrfSpec::disable)
                .authorizeExchange(authorizeExchangeSpec ->{
                    pathConfig.publicPath().forEach(res->{
                        authorizeExchangeSpec.pathMatchers(res).permitAll();
                    });
                    pathConfig.privatePath().forEach(res->{
                        authorizeExchangeSpec.
                            pathMatchers(res).authenticated();});
                })
                .requestCache(requestCacheSpec -> requestCacheSpec.requestCache(serverRequestCache()))
                .oauth2Login(oauth-> oauth.authenticationSuccessHandler(
                        new RedirectServerAuthenticationSuccessHandler(url)
                ))
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .cors(corsSpec -> corsSpec.configurationSource(configurationSource()))
                .build();
    }
    @Bean
    public CorsConfigurationSource configurationSource(){
        CorsConfiguration corsConfiguration = new CorsConfiguration();
        corsConfiguration.setAllowedOrigins(pathConfig.allowOrigin());
        corsConfiguration.setAllowCredentials(true);
        corsConfiguration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        corsConfiguration.setAllowedHeaders(List.of("*"));
        corsConfiguration.setMaxAge(3600L);

        org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource
                urlBasedCorsConfigurationSource = new UrlBasedCorsConfigurationSource();
        urlBasedCorsConfigurationSource.registerCorsConfiguration("/**",corsConfiguration);
        return urlBasedCorsConfigurationSource;
    }
    @Bean
    public ServerRequestCache serverRequestCache(){
        return NoOpServerRequestCache.getInstance();
    }
}
