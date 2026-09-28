package com.beacon.codeservice.submission.dto;

import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.*;

public record RunReqDto(
        @NotBlank(message = "ProblemId Never be empty")
        Long ProblemId,
        @NotBlank(message = "lang never be empty")
        String language,
        @Size(max = 100_000) //100kb size limit
        @NotBlank(message = "sourceCode never be empty")
        String sourceCode,
        @NotEmpty
        List<RunReqTestDto> testCases
) {
}
