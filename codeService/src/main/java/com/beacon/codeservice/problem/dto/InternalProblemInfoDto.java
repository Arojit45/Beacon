package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;

import java.time.LocalDateTime;
import java.util.List;

public record InternalProblemInfoDto(
        String title,
        String topic,
        Difficulty difficulty,
        String status,
        LocalDateTime submitAt
) {
}
