package com.beacon.beacongateway.security;

import com.beacon.beacongateway.security.utils.PathConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.web.server.util.matcher.OrServerWebExchangeMatcher;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.oauth2.client.oidc.web.server.logout.OidcClientInitiatedServerLogoutSuccessHandler;
import org.springframework.security.oauth2.client.registration.ReactiveClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.server.ServerOAuth2AuthorizationRequestResolver;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.csrf.ServerCsrfTokenRepository;
import org.springframework.security.web.server.csrf.WebSessionServerCsrfTokenRepository;
import org.springframework.security.web.server.header.ReferrerPolicyServerHttpHeadersWriter;
import org.springframework.security.web.server.authentication.RedirectServerAuthenticationSuccessHandler;
import org.springframework.security.web.server.header.XFrameOptionsServerHttpHeadersWriter;
import org.springframework.security.web.server.savedrequest.NoOpServerRequestCache;
import org.springframework.security.web.server.savedrequest.ServerRequestCache;
import org.springframework.security.web.server.util.matcher.AndServerWebExchangeMatcher;
import org.springframework.security.web.server.util.matcher.NegatedServerWebExchangeMatcher;
import org.springframework.security.web.server.util.matcher.ServerWebExchangeMatchers;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.web.server.session.CookieWebSessionIdResolver;
import org.springframework.web.server.session.WebSessionIdResolver;

import java.util.List;

@Configuration
@EnableWebFluxSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    @Value("${app.frontend-url}")
    private String url;
    private final PathConfig pathConfig;
    private final ServerOAuth2AuthorizationRequestResolver authorizationRequestResolver;
    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity Http, ReactiveClientRegistrationRepository reactiveClientRegistrationRepository){
        OidcClientInitiatedServerLogoutSuccessHandler logoutSuccessHandler = new OidcClientInitiatedServerLogoutSuccessHandler(reactiveClientRegistrationRepository);
        return Http.csrf(csrf -> csrf
                        .csrfTokenRepository(serverCsrfTokenRepository())
                        .requireCsrfProtectionMatcher(
                                new AndServerWebExchangeMatcher(
                                        new OrServerWebExchangeMatcher(
                                                ServerWebExchangeMatchers.pathMatchers(HttpMethod.POST, "/**"),
                                                ServerWebExchangeMatchers.pathMatchers(HttpMethod.PUT, "/**"),
                                                ServerWebExchangeMatchers.pathMatchers(HttpMethod.DELETE, "/**"),
                                                ServerWebExchangeMatchers.pathMatchers(HttpMethod.PATCH, "/**")
                                        ),
                                        new NegatedServerWebExchangeMatcher(
                                                ServerWebExchangeMatchers.pathMatchers(
                                                        HttpMethod.POST,
                                                        "/beacon/api/v1/auth/process-expired-tokens",
                                                        "/beacon/api/v1/ai/teacher/wakeup",
                                                        "/beacon/api/v1/user/profile/wakeup",
                                                        "/beacon/api/v1/code/problem/wakeup"
                                                )
                                        )
                                )
                        ))
                .headers(headers -> headers
                        .referrerPolicy(referrer ->
                                referrer.policy(
                                        ReferrerPolicyServerHttpHeadersWriter.ReferrerPolicy
                                                .STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                        .frameOptions(frame ->
                                frame.mode(
                                        XFrameOptionsServerHttpHeadersWriter.Mode.DENY
                                )
                        )
                        .contentSecurityPolicy(csp ->
                                csp.policyDirectives(
                                        "default-src 'self';"+
                                                "base-uri 'self';"+
                                                "object-src 'none';"+
                                                "frame-ancestors 'none';"+
                                                "form-action 'self';"+
                                                "script-src 'self';"+
                                                "style-src 'self' 'unsafe-inline';"+
                                                "img-src 'self' data: https:;"+
                                                "font-src 'self' data: https:;"+
                                                "connect-src 'self' https: wss:;"
                                )
                        )
                )
                .authorizeExchange(authorizeExchangeSpec ->{
                    authorizeExchangeSpec.pathMatchers(HttpMethod.GET, "/beacon/api/auth/csrf").permitAll();
                    authorizeExchangeSpec.pathMatchers(HttpMethod.OPTIONS, "/**").permitAll();

                    authorizeExchangeSpec.pathMatchers(HttpMethod.POST,
                            "/beacon/api/v1/auth/process-expired-tokens",
                            "/beacon/api/v1/ai/teacher/wakeup",
                            "/beacon/api/v1/user/profile/wakeup",
                            "/beacon/api/v1/code/problem/wakeup").permitAll();

                    pathConfig.publicPath().forEach(res->{
                        authorizeExchangeSpec.pathMatchers(res).permitAll();
                    });
                    pathConfig.privatePath().forEach(res->{
                        authorizeExchangeSpec.pathMatchers(res).authenticated();
                    });
                    authorizeExchangeSpec.anyExchange().denyAll();
                })
                .requestCache(requestCacheSpec -> requestCacheSpec.requestCache(serverRequestCache()))
                .oauth2Login(oauth-> oauth
                        .authorizationRequestResolver(authorizationRequestResolver)
                        .authenticationSuccessHandler(
                                new RedirectServerAuthenticationSuccessHandler(url)
                        ))
                .logout(logoutSpec -> logoutSpec.logoutSuccessHandler(logoutSuccessHandler))
                .cors(corsSpec -> corsSpec.configurationSource(configurationSource()))
                .build();
    }
    @Bean
    public CorsConfigurationSource configurationSource(){
        CorsConfiguration corsConfiguration = new CorsConfiguration();
        corsConfiguration.setAllowedOrigins(pathConfig.allowOrigin());
        corsConfiguration.setAllowCredentials(true);
        corsConfiguration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        corsConfiguration.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "X-API-VERSION",
                "api-version",
                "X-XSRF-TOKEN")
        );
        corsConfiguration.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource
                urlBasedCorsConfigurationSource = new UrlBasedCorsConfigurationSource();
        urlBasedCorsConfigurationSource.registerCorsConfiguration("/**",corsConfiguration);
        return urlBasedCorsConfigurationSource;
    }
    @Bean
    public ServerRequestCache serverRequestCache(){
        return NoOpServerRequestCache.getInstance();
    }
    @Bean
    public WebSessionIdResolver webSessionIdResolver() {
        CookieWebSessionIdResolver resolver =
                new CookieWebSessionIdResolver();

        resolver.setCookieName("SESSION");
        resolver.addCookieInitializer(cookie -> cookie
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/"));

        return resolver;
    }
    @Bean
    public ServerCsrfTokenRepository serverCsrfTokenRepository(){
        WebSessionServerCsrfTokenRepository repository = new WebSessionServerCsrfTokenRepository();
        repository.setHeaderName("X-XSRF-TOKEN");
        return repository;
    }

}
