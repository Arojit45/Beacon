package com.beacon.beacongateway.dto;

public record UserInfoDto(
        String id,
        String username,
        String email,
        String name
) {
}
