package com.beacon.beacontai.dto;

import jakarta.validation.constraints.NotBlank;

public record TeacherAiReqDto(
        @NotBlank(message = "ProblemId never be null")
        Long problemId,
        @NotBlank(message = "sourceCode never be Blank")
        String sourceCode,
        String userMessage //message is optional
) {
}
