package com.beacon.beaconuser.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record UserStatisticsEntityReqDto(
        @NotBlank
        String user_email,
        @NotNull
        @PositiveOrZero
        Long totalSubmission,
        @NotNull
        @PositiveOrZero
        Long totalAccepted,
        @NotNull
        @PositiveOrZero
        Long totalProblemSolved,
        @NotNull
        @PositiveOrZero
        Long easySolved,
        @NotNull
        @PositiveOrZero
        Long mediumSolved,
        @NotNull
        @PositiveOrZero
        Long hardSolved
) {
}
