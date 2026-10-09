package com.beacon.codeservice.submission.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SubmissionReqDto(
        @NotNull(message = "ProblemId cannot be null")
        @Positive(message = "ProblemId must be positive")
        Long ProblemId,
        @NotNull(message = "language cannot be null")
        String language,
        @NotBlank(message = "sourceCode cannot be empty")
        @Size(
                max = 100_000,
                message = "sourceCode must not exceed 100,000 characters"
        )
        String sourceCode
) {
}
