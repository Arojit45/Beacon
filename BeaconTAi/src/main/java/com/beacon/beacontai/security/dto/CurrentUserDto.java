package com.beacon.beacontai.security.dto;

public record CurrentUserDto(
        String userId,
        String username,
        String email
) {
}
