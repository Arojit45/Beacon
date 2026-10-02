package com.beacon.beaconuser.dto;

import jakarta.persistence.Column;

import java.time.LocalDate;

public record UserCodingActivityResDto(
        LocalDate activityDate,
        Integer submissionCount,
        Integer acceptedCount,
        Integer problemSolvedCount
) {
}
