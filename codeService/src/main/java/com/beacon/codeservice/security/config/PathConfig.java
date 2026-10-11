package com.beacon.codeservice.security.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class PathConfig {

    @Bean(name = "AllowOriginsPath")
    public List<String> allowOrigin(){
       return   List.of("http://localhost:5173/","https://judge0-latest-xaqi.onrender.com");
    }
    @Bean(name = "PublicPath")
    public List<String> publicPath(){
        return List.of(
                "/judge0/callback/**",
                "/user/queue/**");
    }
    @Bean(name = "PrivatePath")
    public List<String> privatePath(){
        return List.of(
                "/ws/**",
                "/problem/**",
                "/submission/**",
                "/testcase/**",
                "/inter/**"
        );
    }
}
