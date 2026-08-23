package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.testCase.entity.TestCase;

public record DecisionResultDto(
        SubmissionTestResult_Status status,
        TestCase testCase,
        int TestcasePass
) {
}
