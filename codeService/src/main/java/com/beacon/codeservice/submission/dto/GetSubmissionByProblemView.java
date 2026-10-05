package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;

import java.time.LocalDateTime;

public record GetSubmissionByProblemView(
        Long submissionId,
        SubmissionStatus status,
        String language,
        Long executionTime,
        Long memoryUsed,
        LocalDateTime submittedAt
) {
}
