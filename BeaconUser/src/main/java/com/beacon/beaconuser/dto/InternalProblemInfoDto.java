package com.beacon.beaconuser.dto;


import java.time.LocalDateTime;

public record InternalProblemInfoDto(
        String title,
        String topic,
        String difficulty,
        String status,
        LocalDateTime submitAt
) {
}
