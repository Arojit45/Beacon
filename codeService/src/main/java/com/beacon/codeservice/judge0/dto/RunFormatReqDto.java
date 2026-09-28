package com.beacon.codeservice.judge0.dto;

import java.util.List;

public record RunFormatReqDto(
        List<RunJudgeReqDto> submissions) {
}
