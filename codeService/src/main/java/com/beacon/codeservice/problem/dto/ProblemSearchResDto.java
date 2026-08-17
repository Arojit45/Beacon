package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Difficulty;

public record ProblemSearchResDto(Long problemId,
                                  String title,
                                  String topic,
                                  Difficulty difficulty,
                                  String AcceptanceRate,
                                  String solveCount) {
}
