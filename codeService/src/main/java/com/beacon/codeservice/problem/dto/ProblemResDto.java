package com.beacon.codeservice.problem.dto;

import org.springframework.http.HttpStatus;

public record ProblemResDto(
        String title,
        String message,
        HttpStatus httpStatus
) {
}
