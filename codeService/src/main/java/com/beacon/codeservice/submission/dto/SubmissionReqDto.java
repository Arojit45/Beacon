package com.beacon.codeservice.submission.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubmissionReqDto(
        @NotBlank(message = "UserId Never be empty")
        Long userId,
        @NotBlank(message = "ProblemId Never be empty")
        Long ProblemId,
        @NotBlank(message = "lang never be empty")
        String language,
        @Size(max = 100_000) //100kb size limit
        @NotBlank(message = "sourceCode never be empty")
        String sourceCode
) {
}
