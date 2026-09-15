package com.beacon.beacontai.dto;

public record TeacherAiReqDto(
        Long problemId,
        String sourceCode,
        String userMessage
) {
}
