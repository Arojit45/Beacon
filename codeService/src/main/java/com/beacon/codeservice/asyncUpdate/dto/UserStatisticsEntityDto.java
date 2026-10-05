package com.beacon.codeservice.asyncUpdate.dto;

public record UserStatisticsEntityDto(
        String user_email,
        Long totalSubmission,
        Long totalAccepted,
        Long totalProblemSolved,
        Long easySolved,
        Long mediumSolved,
        Long hardSolved
) {
}
