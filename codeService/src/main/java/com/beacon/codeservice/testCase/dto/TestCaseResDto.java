package com.beacon.codeservice.testCase.dto;

import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;

public record TestCaseResDto(
        Long testCaseId,
        String input,
        String expectedOutput,
        TestCaseVisibility testCaseVisibility,
        ProblemSummaryDto problemSummaryDto
) {
}
