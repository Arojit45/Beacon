package com.beacon.codeservice.asyncUpdate.dto;

public record ProblemInfoOfUserStats(
        Long totalProblemSolved,
        Long easySolved,
        Long mediumSolved,
        Long hardSolved
) {
}
