package com.beacon.beacongateway.controller;

import com.beacon.beacongateway.dto.UserInfoDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/beacon/api/v1/auth")
public class GatewayController {

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal OAuth2User user) {
        if(user==null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(new UserInfoDto(
                user.getAttribute("sub"),
                user.getAttribute("preferred_username"),
                user.getAttribute("email"),
                user.getAttribute("name")
        ));
    }
}