package com.beacon.codeservice.judge0.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class Judge0Config {
    @Bean
    public RestClient judge0RestClient() {
        return RestClient.builder()
                .baseUrl("http://localhost:2358") // Replace with cloud URL if using RapidAPI/Sulu
                // .defaultHeader("X-Auth-Token", "your-api-key") // Uncomment if auth is required
                .build();
    }
}
