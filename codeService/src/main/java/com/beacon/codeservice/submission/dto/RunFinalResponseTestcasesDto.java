package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;

public record RunFinalResponseTestcasesDto(
        String stdin,
        String userOutput,
        String refOutput,
        SubmissionTestResult_Status status,
        String time
) {
}
