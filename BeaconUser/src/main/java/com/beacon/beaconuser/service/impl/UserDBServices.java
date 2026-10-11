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
        String keycloakId = userinfo.get("keycloak_id");
        String email = userinfo.get("email");
        String username = userinfo.get("User_name");
        String phoneNumber = userinfo.get("phone_number");

        if (keycloakId == null || keycloakId.isBlank()
                || email == null || email.isBlank()
                || username == null || username.isBlank()
                || phoneNumber == null || phoneNumber.isBlank()) {
            throw new IllegalArgumentException(
                    "Required Auth0 user information is missing"
            );
        }

        UserEntity userEntity = new UserEntity();
        userEntity.setKeycloakUserId(keycloakId);
        userEntity.setEmail(email);
        userEntity.setPhoneNumber(phoneNumber);
        userEntity.setUsername(username);
        userEntity.setProfileCompleted(false);
        return userRepo.save(userEntity);
    }
}
