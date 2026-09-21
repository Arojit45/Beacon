package com.beacon.codeservice.judge0.dto;

import lombok.Getter;
import lombok.Setter;

@Getter@Setter
public class JudgeReqDto {
    private String source_code;  // Base64 encoded code
    private int language_id;     // e.g., 62 for Java, 71 for Python
    private String stdin;
    private String callback_url;
    private String expected_output;
    private Long cpu_time_limit;
    private Long memory_limit;
}
