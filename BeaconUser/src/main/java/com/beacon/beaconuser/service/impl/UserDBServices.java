package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserEntity;
import com.beacon.beaconuser.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class UserDBServices {
    private final UserRepo userRepo;
    @Transactional
    public UserEntity saveUserentity(Map<String,String> userinfo){
        UserEntity userEntity = new UserEntity();
        userEntity.setKeycloakUserId(userinfo.get("keycloak_id"));
        userEntity.setEmail(userinfo.get("email"));
        userEntity.setPhoneNumber(userinfo.get("phone_number"));
        userEntity.setUsername(userinfo.get("User_name"));
        userEntity.setProfileCompleted(false);
        return userRepo.save(userEntity);
    }
}
