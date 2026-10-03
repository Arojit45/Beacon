package com.beacon.beaconuser.service;

import com.beacon.beaconuser.dto.DashboardViewDto;
import com.beacon.beaconuser.dto.ProfileViewDto;
import io.jsonwebtoken.Jwt;
import org.springframework.http.ResponseEntity;

import java.util.Map;

public interface IUserService {
    public DashboardViewDto checkUserAndSend(Map<String,String> userInfo);
    public ProfileViewDto getProfileInfo(String keycloakId);
}
