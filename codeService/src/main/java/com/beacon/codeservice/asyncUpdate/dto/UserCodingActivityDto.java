package com.beacon.codeservice.asyncUpdate.dto;

import java.time.LocalDate;

public record UserCodingActivityDto(
        String user_email,
        LocalDate activityDate,
        Integer submissionCount,
        Integer acceptedCount,
        Integer problemSolvedCount
) {
}
