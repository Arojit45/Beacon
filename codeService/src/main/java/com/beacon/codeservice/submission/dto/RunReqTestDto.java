package com.beacon.codeservice.submission.dto;

import jakarta.validation.constraints.NotBlank;

public record RunReqTestDto(
        @NotBlank(message = "input never is blank")
        String stdin,
        String expectedOutput
) {
}
