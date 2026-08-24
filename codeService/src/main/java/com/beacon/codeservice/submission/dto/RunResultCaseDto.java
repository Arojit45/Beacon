package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.testCase.entity.TestCase;

public record RunResultCaseDto(
        TestCase testCase,
        String expected_output
) {
}
