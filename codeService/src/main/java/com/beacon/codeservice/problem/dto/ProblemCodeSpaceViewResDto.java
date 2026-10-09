package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;

import java.util.List;

public record ProblemCodeSpaceViewResDto(
        Long problemId,
        String title,
        String description,
        String topic,
        Difficulty difficulty,
        List<String> constrain,
        List<String> companies,
        String solutionSignature,
        List<TestCaseResDto> testCaseResDtoList
) {
}
