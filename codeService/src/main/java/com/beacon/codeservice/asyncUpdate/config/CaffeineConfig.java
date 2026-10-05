package com.beacon.codeservice.asyncUpdate.config;

import com.beacon.codeservice.asyncUpdate.dto.CachedToken;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CaffeineConfig {
    @Bean
    public Cache<String, CachedToken> keycloakTokenCache() {
        return Caffeine.newBuilder()
                .maximumSize(1)
                .build();
    }
}
