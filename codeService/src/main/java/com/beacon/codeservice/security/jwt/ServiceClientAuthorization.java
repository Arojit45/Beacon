package com.beacon.codeservice.security.jwt;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component("serviceClientAuthorization")
public class ServiceClientAuthorization {

    @Value("${spring.security.oauth2.internal-clients.userservice}")
    private String userServiceClientId;

    @Value("${spring.security.oauth2.internal-clients.aiservice}")
    private String aiServiceClientId;

    public boolean isUserService(Authentication authentication) {
        return hasClientId(authentication, userServiceClientId);
    }

    public boolean isAiService(Authentication authentication) {
        return hasClientId(authentication, aiServiceClientId);
    }

    private boolean hasClientId(
            Authentication authentication,
            String expectedClientId) {

        if (!(authentication instanceof JwtAuthenticationToken jwtAuth)) {
            return false;
        }

        String clientId = jwtAuth.getToken().getClaimAsString("azp");

        return clientId != null && clientId.equals(expectedClientId);
    }
}
