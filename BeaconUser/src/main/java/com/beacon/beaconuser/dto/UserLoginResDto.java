package com.beacon.beaconuser.dto;

import jakarta.persistence.Column;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record UserLoginResDto(
        LocalDate activityDate
) {
}
