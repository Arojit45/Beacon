package com.beacon.codeservice.judge0.dto;

public record JudgeSubmissionsResDto(
        String token,
        String stdout,       // Base64 encoded output
        String stderr,       // Base64 encoded compile error/runtime error
        String expected_output,
        JudgeSubmissionStatus status,
        String execution_time,
        float execution_memory
) {
}
