package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;
import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;

public record MySubmissionViewDto(
        String problem_title,
        String problemTopic,
        String language,
        Difficulty difficulty,
        Long executionTime,
        SubmissionStatus status,
        Long submissionDaysPass
) {
}
