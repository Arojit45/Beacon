package com.beacon.codeservice.problem.dto;

import com.beacon.codeservice.problem.Enum.Language;

public record ProblemTemplateDto(
        String language,
        String template
) {
}
