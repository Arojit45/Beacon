package com.beacon.beacontai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TeacherAiReqDto(
        @NotNull(message = "problemId cannot be null")
        @Positive(message = "problemId must be positive")
        Long problemId,
        @NotBlank(message = "sourceCode cannot be blank")
        @Size(
                max = 100_000,
                message = "sourceCode must not exceed 100,000 characters"
        )
        String sourceCode,
        @NotNull(message = "language cannot be null")
        @Size(max = 20, message = "language must not exceed 20 characters")
        String lang,
        @Size(
                max = 2_500,//nearly 400-500 words
                message = "userMessage must not exceed 2,500 characters"
        )
        String userMessage, //message is optional
        boolean isAudio,
        @Size(
                max = 50,
                message = "voiceArtist must not exceed 50 characters"
        )
        String voiceArtist
) {
}
