package com.beacon.beacontai.dto;

public record TeacherAiConversationResDto(
        String role,
        String message,
        boolean isAudio,
        String voiceArtist
) {
}
