    package com.beacon.codeservice.security;

    import com.beacon.codeservice.security.config.PathConfig;
    import com.beacon.codeservice.security.jwt.Auth0TokenConverter;
    import lombok.RequiredArgsConstructor;
    import org.springframework.context.annotation.Bean;
    import org.springframework.context.annotation.Configuration;
    import org.springframework.http.HttpMethod;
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
    import reactor.core.publisher.Mono;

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
            jwtAuthenticationConverter.setJwtGrantedAuthoritiesConverter(new Auth0TokenConverter());
            jwtAuthenticationConverter.setPrincipalClaimName("email");
            return Http.
                    csrf(AbstractHttpConfigurer::disable)
                    .authorizeHttpRequests(auth->{
                        auth.requestMatchers(HttpMethod.POST, "/problem/wakeup").permitAll();
                        auth.requestMatchers(HttpMethod.PUT,"/judge0/callback/**").permitAll();
                        auth.requestMatchers("/beacon/api/v1/code/problem/**").permitAll();
                        auth.requestMatchers("/beacon/api/v1/code/testcase/**").permitAll();
                        auth.requestMatchers("/ws").authenticated();
                        pathConfig.publicPath().forEach(res-> auth.requestMatchers(res).permitAll());
                        pathConfig.privatePath().forEach(res->auth.requestMatchers(res).authenticated());
                        auth.anyRequest().denyAll();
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
