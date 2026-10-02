package com.beacon.beaconuser.security.dto;

public record CurrentUserDto(
        String userId,
        String username,
        String email
) {
}
