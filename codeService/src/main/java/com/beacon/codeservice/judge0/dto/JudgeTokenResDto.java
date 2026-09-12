package com.beacon.codeservice.judge0.dto;

public record JudgeTokenResDto(
        String expected_output,
        String stdout,
        String time,
        Long memory,
        String token,
        String stderr,     // Base64 encoded compile error/runtime error
        JudgeSubmissionStatus status
) {
}
