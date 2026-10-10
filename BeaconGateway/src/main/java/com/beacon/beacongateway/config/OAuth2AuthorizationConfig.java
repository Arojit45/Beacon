
package com.beacon.beacongateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.registration.ReactiveClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.server.DefaultServerOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.server.ServerOAuth2AuthorizationRequestResolver;

@Configuration
public class OAuth2AuthorizationConfig {

    @Bean
    public ServerOAuth2AuthorizationRequestResolver authorizationRequestResolver(
            ReactiveClientRegistrationRepository clientRegistrationRepository,
            @Value("${AUTH0_AUDIENCE:https://api.beacon.com}") String audience) {

        var resolver = new DefaultServerOAuth2AuthorizationRequestResolver(
                clientRegistrationRepository
        );
        resolver.setAuthorizationRequestCustomizer(builder ->
                builder.additionalParameters(parameters ->
                        parameters.put("audience", audience)));

        return resolver;
    }
}
