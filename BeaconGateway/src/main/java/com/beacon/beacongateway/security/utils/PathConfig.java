package com.beacon.beacongateway.security.utils;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class PathConfig {

    @Value(value = "${app.frontend-url}")
    public String UI_URL;
    @Bean(name = "AllowOriginsPath")
    public List<String> allowOrigin(){
       return   List.of(
               UI_URL
        );
    }
    @Bean(name = "PublicPath")
    public List<String> publicPath(){
        return List.of("/oauth2/**",
                "/login/**",
                "/beacon/api/v1/auth/me"
        );
    }
    @Bean(name = "PrivatePath")
    public List<String> privatePath(){
        return List.of(
                "/beacon/api/v1/code/ws",
                "/beacon/api/v1/code/ws/**",
                "/beacon/api/v1/code/problem/**",
                "/beacon/api/v1/code/submission/**",
                "/beacon/api/v1/ai/**",
                "/beacon/api/v1/user/**"
        );
    }
}
