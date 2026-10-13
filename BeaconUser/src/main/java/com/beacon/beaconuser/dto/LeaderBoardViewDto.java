package com.beacon.beaconuser.dto;

import java.util.List;

public record LeaderBoardViewDto(
        List<UsersInfoForLeaderBoardDto> usersInfoForLeaderBoardDtos,
        String currentUsername,
        Integer rank,
        Long totalProblemsSolved,
        Integer longestStreak

) {
}
