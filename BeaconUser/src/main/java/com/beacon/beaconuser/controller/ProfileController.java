package com.beacon.beaconuser.controller;

import com.beacon.beaconuser.dto.ProfileDto;
import com.beacon.beaconuser.dto.UserCodingActivityReqDto;
import com.beacon.beaconuser.dto.UserStatisticsEntityReqDto;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.service.IUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/profile")
@RequiredArgsConstructor
@Validated
public class ProfileController {
    private final UserInfoMapper userInfoMapper;
    private final IUserService iUserService;
    @GetMapping(value = "/dash",version = "1.0")
    public ResponseEntity<?> User_IsPresentIfNotCreateAndSendUser(@AuthenticationPrincipal Jwt jwt){
        System.out.println(jwt.getClaims());
        Map<String,String> userinfo = userInfoMapper.mapUserinfo(jwt);
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.checkUserAndSend(userinfo));
    }
    @GetMapping(value = "/info",version = "1.0")
    public ResponseEntity<?> profilePage_User_Info(@AuthenticationPrincipal Jwt jwt){
        String KeycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.getProfileInfo(KeycloakId));
    }

    @GetMapping(value = "/leaderboard",version = "1.0")
    public ResponseEntity<?> leaderBoard_Info(@AuthenticationPrincipal Jwt jwt){
        String KeycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.leaderBoardInfo(KeycloakId));
    }

    @PutMapping(value = "/impro",version = "1.0")
    public void updateProfile_info(@RequestBody @Valid ProfileDto profileDto, @AuthenticationPrincipal Jwt jwt){
        String KeycloakId = jwt.getClaims().get("sub").toString();
        iUserService.modifyProfileInfo(profileDto,KeycloakId);
        return;
    }

    @PutMapping(value = "/userstatics",version = "1.0")
    public void updateUserStatics(@RequestBody UserStatisticsEntityReqDto userStatisticsEntityReqDto){
        System.out.println("Come for User satts");
        iUserService.updateUserStatistic(userStatisticsEntityReqDto);
    }

    @PutMapping(value = "/usercodeactivity",version = "1.0")
    public void updateUserCodingActivity(@RequestBody UserCodingActivityReqDto userCodingActivityReqDto){
        System.out.println("Come for coding");
        iUserService.updateCodingActivity(userCodingActivityReqDto);
    }

    @Value("${app.secur_key}")
    String secretKey;
    @PostMapping("/wakeup")
    public ResponseEntity<String> runTask(@RequestHeader("X-API-KEY") String incomingKey) {
        if (!secretKey.equals(incomingKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Secret Token");
        }
        // Execute your heavy cron logic here securely
        return ResponseEntity.ok("Cron execution successful");
    }

}
