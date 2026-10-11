package com.beacon.beacontai.security.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class PathConfig {

    @Bean(name = "AllowOriginsPath")
    public List<String> allowOrigin(){
       return   List.of("https://beaconui.vercel.app");
    }
    @Bean(name = "PrivatePath")
    public List<String> privatePath(){
        return List.of("/teacher/**"
        );
    }
}
