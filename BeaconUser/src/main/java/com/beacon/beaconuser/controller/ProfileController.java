package com.beacon.beaconuser.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/profile")
public class ProfileController {
    public ResponseEntity<?> User_IsPresentIfNotCreateAndSendUser(@AuthenticationPrincipal Jwt jwt){
        String email = jwt.getClaims().get("email").toString();

    }
}
