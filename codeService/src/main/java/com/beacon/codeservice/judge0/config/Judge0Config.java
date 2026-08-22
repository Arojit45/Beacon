package com.beacon.codeservice.judge0.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration

public class Judge0Config {
    @Value("${judge0.api.url}")
    private String api_url;
    @Bean
    public RestClient judge0RestClient() {
        return RestClient.builder()
                .baseUrl(api_url) // Replace with cloud URL if using RapidAPI/Sulu
                // .defaultHeader("X-Auth-Token", "your-api-key") // Uncomment if auth is required
                .build();
    }
}
