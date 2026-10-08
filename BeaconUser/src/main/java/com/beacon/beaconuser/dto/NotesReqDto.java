package com.beacon.beaconuser.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NotesReqDto(
        @NotNull
        Long problemId,
        @Size(max=2000)
        String content
) {
}
