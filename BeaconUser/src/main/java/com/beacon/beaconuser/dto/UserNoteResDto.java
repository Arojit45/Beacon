package com.beacon.beaconuser.dto;

public record UserNoteResDto(
        ProblemResDto problem,
        String content
) {
}
