package com.beacon.beacontai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing(auditorAwareRef ="auditorawareimpl")
public class BeaconTAiApplication {
    public static void main(String[] args) {
        SpringApplication.run(BeaconTAiApplication.class, args);
    }

}
