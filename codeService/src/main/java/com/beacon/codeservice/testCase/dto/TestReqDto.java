package com.beacon.codeservice.testCase.dto;

import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumeratedValue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record TestReqDto(
        @NotBlank(message = "input is never be empty")
        String input,
        @NotBlank(message = "expectedOutput is never be empty")
        String expectedOutput,
        @NotBlank(message = "testCaseVisibility is never be empty")
        @Enumerated(EnumType.STRING)
        TestCaseVisibility testCaseVisibility
) {
}
