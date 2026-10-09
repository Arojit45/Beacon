package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record ProblemReqDto(
                         @NotBlank(message = "title never be empty")
                         @Size(max = 200, message = "title must not exceed 200 characters")
                         String title,

                         @NotBlank(message = "description never be empty")
                         @Size(max = 20_000, message = "description must not exceed 20,000 characters")
                         String description,

                         @NotBlank(message = "topic never be empty")
                         @Size(max = 100, message = "topic must not exceed 100 characters")
                         String topic,

                         @Enumerated(EnumType.STRING)
                         @NotNull(message = "difficulty cannot be null")
                         Difficulty difficulty,

                         @Size(max = 50, message = "maximum 50 constraints are allowed")
                         List<
                                 @Size(max = 500, message = "constraint must not exceed 500 characters")
                                 @NotBlank(message = "constrain cannot be blank")
                                         String> constrain,

                         List<
                                 @NotBlank(message = "company cannot be blank")
                                 @Size(max = 100, message = "company name must not exceed 100 characters")
                                         String> companies,

                         @NotNull(message = "timeLimit never be null")
                         @Max(value = 15,message = "Cpu_time-value max 15s")
                         @Min(value = 3,message = "Cpu_time-value min 1s")
                         Long timeLimit,

                         @Min(value = 2048,message = "memoryLimit must be greater than 2048Kb")
                         @Max(value = 524288, message = "memoryLimit must not exceed 512 MB")
                         @NotNull(message = "memoryLimit never be null")
                         Long memoryLimit,
                         @Size(max = 10, message = "maximum 10 companies are allowed")
                         @Valid
                         @Size(max = 20, message = "maximum 20 solutions are allowed")
                         List<ProblemSolutionDto> problemSolutionlist,
                         @Valid
                         @Size(max = 20, message = "maximum 20 templates are allowed")
                         List<ProblemTemplateDto> problemTemplates
) {
}
