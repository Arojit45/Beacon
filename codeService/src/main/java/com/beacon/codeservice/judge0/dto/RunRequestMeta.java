package com.beacon.codeservice.judge0.dto;

import com.beacon.codeservice.judge0.Enum.ExecutionType;

public record RunRequestMeta(int testCaseIndex,
                             ExecutionType executionType) {
}
