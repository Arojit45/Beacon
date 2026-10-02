package com.beacon.beaconuser.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardViewDto(
        String email,
        String name,
        List<LocalDate> ActiveDate,
        Integer easy,
        Integer medium,
        Integer hard
) {
}
