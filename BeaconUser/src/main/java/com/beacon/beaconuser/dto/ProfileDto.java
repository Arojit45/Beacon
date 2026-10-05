package com.beacon.beaconuser.dto;

import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

public record ProfileDto(
        @Size(max = 20, message = "Name must be between 1 and 20 characters")
        String displayName,
        @Size(max = 7000000, message = "The image size exceeds the allowed 5MB limit")
        String avatarUrl,
        @Size(min = 10, max = 500, message = "Bio must be between 10 and 200 characters")
        String bio,
        @Size(min = 10, max = 50, message = "Address must be between 10 and 200 characters")
        String address,
        @URL(message = "The provided string must be a valid URL")
        String github,
        @URL(message = "The provided string must be a valid URL")
        String linkedin
) {
}
