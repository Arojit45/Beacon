    package com.beacon.beaconuser.security;

    import com.beacon.beaconuser.security.config.PathConfig;
    import com.beacon.beaconuser.security.jwt.KeyCloakTokenConverter;
    import lombok.RequiredArgsConstructor;
    import org.springframework.context.annotation.Bean;
    import org.springframework.context.annotation.Configuration;
    import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
    import org.springframework.security.config.annotation.web.builders.HttpSecurity;
    import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
    import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
    import org.springframework.security.config.http.SessionCreationPolicy;
    import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
    import org.springframework.security.web.SecurityFilterChain;
    import org.springframework.web.cors.CorsConfiguration;
    import org.springframework.web.cors.CorsConfigurationSource;
    import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

    import java.util.List;

    @Configuration
    @EnableWebSecurity
    @EnableMethodSecurity
    @RequiredArgsConstructor
    public class SecurityConfig {
        private final PathConfig pathConfig;
        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity Http){
            JwtAuthenticationConverter jwtAuthenticationConverter = new JwtAuthenticationConverter();
            jwtAuthenticationConverter.setJwtGrantedAuthoritiesConverter(new KeyCloakTokenConverter());
            jwtAuthenticationConverter.setPrincipalClaimName("email");
            return Http.
                    csrf(AbstractHttpConfigurer::disable)
                    .sessionManagement(session->session
                            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                    .authorizeHttpRequests(auth->{
                        pathConfig.privatePath().forEach(res->auth.requestMatchers(res).authenticated());
                        auth.anyRequest().denyAll();
                    })
                    .oauth2ResourceServer(config->config
                            .jwt(jwtConfigurer -> jwtConfigurer
                                    .jwtAuthenticationConverter(jwtAuthenticationConverter)))
                    .formLogin(AbstractHttpConfigurer::disable)
                    .cors(AbstractHttpConfigurer::disable)
                    .build();
        }

        public CorsConfigurationSource configurationSource(){
            CorsConfiguration corsConfiguration = new CorsConfiguration();
            corsConfiguration.setAllowedOrigins(pathConfig.allowOrigin());
            corsConfiguration.setAllowCredentials(true);
            corsConfiguration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
            corsConfiguration.setAllowedHeaders(List.of(
                    "Authorization",
                    "Content-Type",
                    "Accept",
                    "Origin","API-VERSION",
                    "X-API-REQUEST_TIME"
            ));
            corsConfiguration.setMaxAge(3600L);
            UrlBasedCorsConfigurationSource urlBasedCorsConfigurationSource = new UrlBasedCorsConfigurationSource();
            urlBasedCorsConfigurationSource.registerCorsConfiguration("/**",corsConfiguration);
            return urlBasedCorsConfigurationSource;
        }
    }
