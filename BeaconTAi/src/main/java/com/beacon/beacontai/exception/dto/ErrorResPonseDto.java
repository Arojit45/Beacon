package com.beacon.beacontai.exception.dto;

import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

public record ErrorResPonseDto(
        HttpStatus httpStatus,
        String msg,
        LocalDateTime time
) {
}
