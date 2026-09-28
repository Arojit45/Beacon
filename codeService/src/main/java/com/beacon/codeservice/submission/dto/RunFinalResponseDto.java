package com.beacon.codeservice.submission.dto;

import java.util.List;

public record RunFinalResponseDto(
        String source,
        List<RunFinalResponseTestcasesDto> runFinalResponseTestcasesDtos
) {
}
