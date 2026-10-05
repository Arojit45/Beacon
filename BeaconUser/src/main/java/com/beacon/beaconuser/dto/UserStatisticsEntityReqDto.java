package com.beacon.beaconuser.dto;

public record UserStatisticsEntityReqDto(
        String user_email,
        Long totalSubmission,
        Long totalAccepted,
        Long totalProblemSolved,
        Long easySolved,
        Long mediumSolved,
        Long hardSolved
) {
}
