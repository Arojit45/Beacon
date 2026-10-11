package com.beacon.codeservice.asyncUpdate.api;


import com.beacon.codeservice.asyncUpdate.dto.CachedToken;
import com.beacon.codeservice.asyncUpdate.dto.KeycloakTokenResponseDto;
import com.github.benmanes.caffeine.cache.Cache;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.Map;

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
    private final Cache<String, CachedToken> cachedTokenCache;
    private final RestClient restClient;
    @Value("${keycloak.audience}")
    private String audience;
    public synchronized  String getAccessToken(){
            CachedToken res =  cachedTokenCache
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

        cachedTokenCache.put(cache_key, cachedToken);

        return cachedToken.accessToken();
    }
}
