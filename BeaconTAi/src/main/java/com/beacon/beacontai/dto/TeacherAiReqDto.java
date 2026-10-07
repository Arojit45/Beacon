package com.beacon.beacontai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TeacherAiReqDto(
        @NotNull
        Long problemId,
        @NotBlank(message = "sourceCode never be Blank")
        String sourceCode,
        String lang,
        String userMessage, //message is optional
        boolean isAudio,
        String voiceArtist
) {
}
