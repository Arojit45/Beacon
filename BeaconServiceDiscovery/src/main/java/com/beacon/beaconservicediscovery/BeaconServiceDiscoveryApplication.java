package com.beacon.beaconservicediscovery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class BeaconServiceDiscoveryApplication {

    public static void main(String[] args) {
        SpringApplication.run(BeaconServiceDiscoveryApplication.class, args);
    }

}
