package com.beacon.codeservice.judge0.dto;

public record JudgeReqDto(
                          String source_code,  // Base64 encoded code
                          int language_id,     // e.g., 62 for Java, 71 for Python
                          String stdin,
                          String callback_url,
                          String expected_output,
                          Long cpu_time_limit,
                          Long memory_limit) {
}
