package com.beacon.beaconuser.dto;

import java.time.LocalDateTime;

public record NotesView(
        Long problemId,
        String title,
        String topic,
        String difficulty,
        String status,
        LocalDateTime submitAt,
        String notes
) {
}
