package com.beacon.codeservice.exception.dto;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

public record GlobalExceptionDto(
        String apiPath,
        String message,
        HttpStatus httpStatus,
        LocalDateTime timestamp

) {
}
