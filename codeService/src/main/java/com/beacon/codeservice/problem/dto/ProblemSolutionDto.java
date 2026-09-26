package com.beacon.codeservice.problem.dto;

import jakarta.validation.constraints.NotBlank;

public record ProblemSolutionDto(
        @NotBlank(message = "problemSolution language never be blank")
        String language,
        @NotBlank(message = "problemSolution correctCode never be blank")
        String correctCode
) {
}
