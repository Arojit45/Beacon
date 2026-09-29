package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;

import java.util.List;

public record ProblemCodeSpaceViewResDto(
        Long problemId,
        String title,
        String description,
        String topic,
        Difficulty difficulty,
        List<String> constrain,
        List<ProblemSolutionDto> problemSolution,
        List<ProblemTemplateDto> problemTemplate
) {
}
