package com.beacon.beaconconfig_server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.config.server.EnableConfigServer;

@SpringBootApplication
@EnableConfigServer
public class BeaconConfigServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(BeaconConfigServerApplication.class, args);
    }

}
