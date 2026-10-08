package com.beacon.beaconuser.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDate;

public record UserCodingActivityReqDto(
        @NotBlank
        String user_email,
        LocalDate activityDate,
        @NotNull
        @PositiveOrZero
        Integer submissionCount,
        @NotNull
        @PositiveOrZero
        Integer acceptedCount,
        @NotNull
        @PositiveOrZero
        Integer problemSolvedCount
) {
}
