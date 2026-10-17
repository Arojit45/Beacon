package com.beacon.beaconuser.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardViewDto(
        Long userId,
        String email,
        String name,
        LocalDate registerAt,
        List<LocalDate> ActiveDate,
        Integer longestSteak,
        Integer currentSteak,
        Long easy,
        Long medium,
        Long hard
) {
}
