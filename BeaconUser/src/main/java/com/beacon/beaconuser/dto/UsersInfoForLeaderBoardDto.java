package com.beacon.beaconuser.dto;

public record UsersInfoForLeaderBoardDto(
        String name,
        Integer rank,
        Long totalProblemsSolved
) {
}
