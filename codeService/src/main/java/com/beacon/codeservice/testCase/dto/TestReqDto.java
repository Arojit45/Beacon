package com.beacon.codeservice.testCase.dto;

import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumeratedValue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TestReqDto(
        @NotBlank(message = "input cannot be empty")
        @Size(
                max = 5_000,
                message = "input must not exceed 5,000 characters"
        )        String input,
        @NotBlank(message = "expectedOutput  cannot be empty")
        @Size(
                max = 5_000,
                message = "expectedOutput  must not exceed 5,000 characters"
        )        String expectedOutput,
        @NotNull(message = "testCaseVisibility cannot be null")
        TestCaseVisibility testCaseVisibility
) {
}
