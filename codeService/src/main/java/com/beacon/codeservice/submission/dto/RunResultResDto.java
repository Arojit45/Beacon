package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.testCase.entity.TestCase;

import java.util.List;

public record RunResultResDto(
        SubmissionStatus status,
        String sourceCode,
        String language,
        Integer executionTime,
        List<RunResultCaseDto> Cases

) {
}
