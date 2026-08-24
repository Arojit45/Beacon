package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;

import java.time.LocalDateTime;

public record SubmissionExecuteResDto(
        Long id,
        SubmissionStatus status,
        String sourceCode,
        String language,
        SubmissionResultMetaDTo submissionResultMetaDTo,
        LocalDateTime submittedAt
        ) {
}
