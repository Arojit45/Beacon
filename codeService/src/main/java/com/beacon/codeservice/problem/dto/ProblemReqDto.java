package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record ProblemReqDto(
                         @NotBlank(message = "title never be empty")
                         String title,
                         @NotBlank(message = "description never be empty")
                         String description,
                         @NotBlank(message = "topic never be empty")
                         String topic,
                         @NotBlank(message = "difficulty never be empty")
                         @Enumerated(EnumType.STRING)
                         Difficulty difficulty,
                         List<@NotBlank(message = "constrain cannot be blank") String> constrain,
                         @NotNull(message = "timeLimit never be null")
                         Long timeLimit,
                         @NotNull(message = "memoryLimit never be null")
                         Long memoryLimit
) {
}
