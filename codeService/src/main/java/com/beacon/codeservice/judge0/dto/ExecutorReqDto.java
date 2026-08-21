package com.beacon.codeservice.judge0.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ExecutorReqDto(
        @NotBlank(message = "SourceCode never be Blank")
        @Size(max = 102400, message = "String must not exceed 100 KB") //upto 100kb
        String source_code,
        @NotBlank(message = "Language Never be Blank")
        String language,
        @NotBlank(message = "input never be Blank")
        String stdin,
        @NotBlank(message = "expected_output never be empty")
        String expected_output,
        @NotBlank(message = "cpuLimit Never be Blank")
        Long cpuTimeLimit,
        @NotBlank(message = "Never be Blank")
        Long memoryLimit
) {
}
