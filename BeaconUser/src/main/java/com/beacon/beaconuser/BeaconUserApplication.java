package com.beacon.beaconuser;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing(auditorAwareRef ="auditorawareimpl")
@SpringBootApplication
public class BeaconUserApplication {

    public static void main(String[] args) {
        SpringApplication.run(BeaconUserApplication.class, args);
    }

}
