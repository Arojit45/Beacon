package com.beacon.codeservice.judge0.dto;

import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class JudgeSubmissionsResDto {
    private TestCase testcase;
    private String token;
    private String stdout;       // Base64 encoded output
    private String stderr;     // Base64 encoded compile error/runtime error
    private String expected_output;
    private JudgeSubmissionStatus status;
    private Integer execution_time;
    private Integer execution_memory;
}
