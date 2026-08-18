package com.beacon.codeservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing(auditorAwareRef ="auditorawareimpl")
@SpringBootApplication
public class CodeServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CodeServiceApplication.class, args);
    }

}
