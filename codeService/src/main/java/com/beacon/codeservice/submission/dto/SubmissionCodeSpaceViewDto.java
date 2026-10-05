package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;

import java.time.LocalDateTime;

public record SubmissionCodeSpaceViewDto(
        Long id,
        String sourceCode,
        SubmissionStatus status,
        Long executionTime,
        Long memoryUsed,
        LocalDateTime submittedAt
) {
}
