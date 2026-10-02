package com.beacon.beaconuser.service;

import com.beacon.beaconuser.dto.DashboardViewDto;
import io.jsonwebtoken.Jwt;
import org.springframework.http.ResponseEntity;

public interface IUserService {
    public ResponseEntity<DashboardViewDto> checkUserAndSend(String email, Jwt jwt);
}
