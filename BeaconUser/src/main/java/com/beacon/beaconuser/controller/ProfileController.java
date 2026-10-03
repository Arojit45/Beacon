package com.beacon.beaconuser.controller;

import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/profile")
@RequiredArgsConstructor
public class ProfileController {
    private final UserInfoMapper userInfoMapper;
    private final IUserService iUserService;
    @GetMapping(value = "/dash",version = "1.0")
    public ResponseEntity<?> User_IsPresentIfNotCreateAndSendUser(@AuthenticationPrincipal Jwt jwt){
        Map<String,String> userinfo = userInfoMapper.mapUserinfo(jwt);
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.checkUserAndSend(userinfo));
    }
    @GetMapping(value = "/",version = "1.0")
    public ResponseEntity<?> profilePage_User_Info(@AuthenticationPrincipal Jwt jwt){
        String KeycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.getProfileInfo(KeycloakId));
    }

}
