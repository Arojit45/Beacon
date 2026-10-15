package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.testCase.entity.TestCase;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SubmissionResultMetaDTo(
        BigDecimal executionTime,
        Long memoryUsed,
        List<TestCase> testCase,
        String actualResultOfTheErrorTestcase,
        TestCase errorTestcase,
        Integer totalTestcase,
        Integer testcasePass
) {
}
