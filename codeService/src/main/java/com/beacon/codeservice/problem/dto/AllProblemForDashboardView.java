package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;

import java.util.List;

public record AllProblemForDashboardView(
        Long problemId,
        String title,
        String topic,
        Difficulty difficulty,
        Double acceptance
) {
}
