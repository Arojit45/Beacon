package com.beacon.codeservice.submission.dto;

import java.time.LocalDateTime;

public record SubmissionUserProfileView(
        String problemTitle,
        Long submissionDaysPass
) {
}
