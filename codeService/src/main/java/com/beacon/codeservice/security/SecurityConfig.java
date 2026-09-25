    package com.beacon.codeservice.security;

    import com.beacon.codeservice.security.config.PathConfig;
    import com.beacon.codeservice.security.jwt.KeyCloakTokenConverter;
    import lombok.RequiredArgsConstructor;
    import org.springframework.context.annotation.Bean;
    import org.springframework.context.annotation.Configuration;
    import org.springframework.core.annotation.Order;
    import org.springframework.core.convert.converter.Converter;
    import org.springframework.security.authentication.AbstractAuthenticationToken;
    import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
    import org.springframework.security.config.annotation.web.builders.HttpSecurity;
    import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
    import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
    import org.springframework.security.config.http.SessionCreationPolicy;
    import org.springframework.security.oauth2.jwt.Jwt;
    import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
    import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
    import org.springframework.security.web.SecurityFilterChain;
    import reactor.core.publisher.Mono;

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
                    .authorizeHttpRequests(auth->{
                        auth.requestMatchers("/beacon/api/v1/code/judge0/callback").permitAll();
                        pathConfig.publicPath().forEach(res-> auth.requestMatchers(res).permitAll());
                        pathConfig.privatePath().forEach(res->auth.requestMatchers(res).authenticated());
                    })
                    .sessionManagement(session->session
                            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                    .oauth2ResourceServer(config->config
                            .jwt(jwtConfigurer -> jwtConfigurer
                                    .jwtAuthenticationConverter(jwtAuthenticationConverter)))
                    .formLogin(AbstractHttpConfigurer::disable)
                    .cors(AbstractHttpConfigurer::disable)
                    .build();
        }
    }
