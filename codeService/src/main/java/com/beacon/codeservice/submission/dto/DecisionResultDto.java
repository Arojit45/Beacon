package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.testCase.entity.TestCase;

public record DecisionResultDto(
        SubmissionStatus status,
        TestCase testCase,
        String actualResult,
        int TestcasePass
) {
}
