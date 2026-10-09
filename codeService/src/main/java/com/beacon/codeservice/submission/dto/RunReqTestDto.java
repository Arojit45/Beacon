package com.beacon.codeservice.submission.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RunReqTestDto(
        @NotBlank(message = "stdin cannot be blank")
        @Size(
                max = 5_000,
                message = "stdin must not exceed 5,000 characters"
        )

        String stdin
) {
}
