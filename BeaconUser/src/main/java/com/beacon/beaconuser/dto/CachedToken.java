package com.beacon.beaconuser.dto;

import java.time.Instant;

public record CachedToken(
        String accessToken,
        Instant expiresAt
) {
    public boolean isValid() {
        return Instant.now().isBefore(expiresAt);
    }
}