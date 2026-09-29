package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import org.springframework.http.HttpStatus;

import java.util.List;

public record ProblemResDto(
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
