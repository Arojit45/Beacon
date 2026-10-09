package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;

public record RunReqDto(
        @NotNull(message = "problemId cannot be null")
        @Positive(message = "problemId must be positive")
        Long ProblemId,
        @NotNull(message = "language cannot be null")
        String language,
        @NotBlank(message = "sourceCode cannot be empty")
        @Size(
                max = 100_000,
                message = "sourceCode must not exceed 100,000 characters"
        )
        String sourceCode,
        @NotEmpty(message = "testCases cannot be empty")
        @Size(max = 20, message = "maximum 20 test cases are allowed")
        @Valid
        List<RunReqTestDto> testCases
) {
}
