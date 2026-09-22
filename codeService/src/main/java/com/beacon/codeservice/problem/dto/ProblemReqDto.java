package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

                         @Enumerated(EnumType.STRING)
                         Difficulty difficulty,

                         List<@NotBlank(message = "constrain cannot be blank") String> constrain,
                         @NotNull(message = "timeLimit never be null")
                         @Max(value = 15000,message = "Cpu_time-value max 15ms")
                         @Min(value = 1000,message = "Cpu_time-value min 1sms")
                         Long timeLimit,

                         @Min(value = 2048,message = "memoryLimit must be greater than 2048Kb")
                         @Max(value = 524288, message = "memoryLimit must not exceed 512 MB")
                         @NotNull(message = "memoryLimit never be null")
                         Long memoryLimit
) {
}
