package com.beacon.codeservice.judge0.dto;

import com.beacon.codeservice.testCase.entity.TestCase;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ExecutorReqDto(
        @NotBlank(message = "SourceCode never be Blank")
        @Size(max = 102400, message = "String must not exceed 100 KB") //upto 100kb
        String source_code,
        @NotBlank(message = "Language Never be Blank")
        String language,
        @NotBlank(message = "TestCase Never be Blank")
        TestCase testCase
) {
}
