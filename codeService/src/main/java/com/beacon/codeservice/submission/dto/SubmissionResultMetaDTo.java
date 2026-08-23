package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.testCase.entity.TestCase;

import java.time.LocalDateTime;
import java.util.List;

public record SubmissionResultMetaDTo(
        Integer executionTime,
        Integer memoryUsed,
        List<TestCase> testCase,
        TestCase errorTestcase,
        Integer totalTestcase,
        Integer testcasePass
) {
}
