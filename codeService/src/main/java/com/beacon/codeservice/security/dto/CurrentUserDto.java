package com.beacon.codeservice.security.dto;

public record CurrentUserDto(
        String userId,
        String username,
        String email
) {
}
