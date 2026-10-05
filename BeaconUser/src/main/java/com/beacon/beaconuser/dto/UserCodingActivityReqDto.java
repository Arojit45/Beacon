package com.beacon.beaconuser.dto;

import java.time.LocalDate;

public record UserCodingActivityReqDto(
        String user_email,
        LocalDate activityDate,
        Integer submissionCount,
        Integer acceptedCount,
        Integer problemSolvedCount
) {
}
