package com.beacon.codeservice.submission.dto;

public record ExecutionReqDto(String source_code,
                              String language,
                              String stdin,
                              String expected_output,
                              Long cpuTimeLimit,
                              Long memoryLimit) {
}
