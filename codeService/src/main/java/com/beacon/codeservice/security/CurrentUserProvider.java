package com.beacon.codeservice.security;

import com.beacon.codeservice.security.dto.CurrentUserDto;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;


@Component
public class CurrentUserProvider {
    public CurrentUserDto getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        JwtAuthenticationToken jwtAuthenticationToken =
                (JwtAuthenticationToken) authentication;

        assert jwtAuthenticationToken != null;
        Jwt jwt = jwtAuthenticationToken.getToken();

        return new CurrentUserDto(
                jwt.getSubject(),
                jwt.getClaimAsString("preferred_username"),
                jwt.getClaimAsString("email")
        );
    }
}
