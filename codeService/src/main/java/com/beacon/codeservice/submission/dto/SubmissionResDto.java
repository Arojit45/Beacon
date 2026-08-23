package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.testCase.entity.TestCase;

import java.time.LocalDateTime;
import java.util.List;

public record SubmissionResDto(
        Long id,
        SubmissionStatus status,
        String sourceCode,
        String language,
        SubmissionResultMetaDTo submissionResultMetaDTo,
        LocalDateTime submittedAt
        ) {
}
