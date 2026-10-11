package com.beacon.beaconuser.service.api;

import com.beacon.beaconuser.config.RestClientConfig;
import com.beacon.beaconuser.dto.CachedToken;
import com.beacon.beaconuser.dto.KeycloakTokenResponseDto;
import com.github.benmanes.caffeine.cache.Cache;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import java.util.Objects;

@Component
@RequiredArgsConstructor
public class GetAccessTokenFromKeycloak {
    @Value("${keycloak.client_ID}")
    private String clientId;
    @Value("${keycloak.client_Secret}")
    private String clientSecret;
    @Value("${keycloak.grant_Type}")
    private String grantType;
    @Value("${keycloak.token_Url}")
    private String token_url;
    @Value("${cache.cache_code_accessToken}")
    private String cache_key;
    @Value("${keycloak.audience}")
    private String audience;
    private final Cache<String, CachedToken> keycloakTokenCache;
    private final RestClient restClient;
    public synchronized  String getAccessToken(){
            CachedToken res =  keycloakTokenCache
                .getIfPresent(cache_key);
        if (res != null && res.isValid()) {
            return res.accessToken();
        }
        Map<String, String> requestBody = Map.of(
                "client_id", clientId,
                "client_secret", clientSecret,
                "audience", audience,
                "grant_type", grantType
        );
        //We implement cache because it Save Calling Keycloak for each and Expire in 270 ms
        KeycloakTokenResponseDto response = restClient
                .post()
                .uri(token_url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(KeycloakTokenResponseDto.class);
        if (response == null
                || response.accessToken() == null
                || response.accessToken().isBlank()
                || response.expiresIn() == null
                || response.expiresIn() <= 30) {
            throw new IllegalStateException(
                    "Auth0 returned an invalid access token response"
            );
        }

        Instant expiresAt = Instant.now()
                .plusSeconds(response.expiresIn() - 30);

        CachedToken cachedToken =
                new CachedToken(response.accessToken(), expiresAt);

        keycloakTokenCache.put(cache_key, cachedToken);

        return cachedToken.accessToken();
    }
}
