package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.testCase.entity.TestCase;

import java.time.LocalDateTime;

public record SubmissionResDto(
        Long id,
        SubmissionStatus status,
        String sourceCode,
        String language,
        Long executionTime,
        Long memoryUsed,
        LocalDateTime submittedAt,
        String errorMessages,
        Long totalTestcase,
        Long testcasePass

) {
}
