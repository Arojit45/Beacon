package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;

import java.util.List;

public record ProblemReqDto(
                         String title,
                         String description,
                         String topic,
                         Difficulty difficulty,
                         List<String> constrain,
                         Long timeLimit,
                         Long memoryLimit
) {
}
