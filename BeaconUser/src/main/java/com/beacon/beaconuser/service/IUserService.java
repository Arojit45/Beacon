package com.beacon.beaconuser.service;

import com.beacon.beaconuser.dto.DashboardViewDto;
import io.jsonwebtoken.Jwt;
import org.springframework.http.ResponseEntity;

import java.util.Map;

public interface IUserService {
    public DashboardViewDto checkUserAndSend(String email, Map<String,String> userInfo);
}
