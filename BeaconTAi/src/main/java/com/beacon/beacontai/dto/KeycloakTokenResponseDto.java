package com.beacon.beacontai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record KeycloakTokenResponseDto(
        @JsonProperty("access_token")
        String accessToken,

        @JsonProperty("expires_in")
        Long expiresIn

) {
}
