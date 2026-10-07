package com.beacon.beacontai.dto;

import com.beacon.beacontai.Enum.MessageRole;

public record TeacherAiResDto(
        String role,
        String message
) {
}
