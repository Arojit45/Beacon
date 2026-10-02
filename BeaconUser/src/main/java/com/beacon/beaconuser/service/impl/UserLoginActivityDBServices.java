package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserLoginActivityEntity;
import com.beacon.beaconuser.repo.UserLoginActivityRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;

@Component
@RequiredArgsConstructor
public class UserLoginActivityDBServices {
    private final UserLoginActivityRepo userLoginActivityRepo;
    @Transactional
    public UserLoginActivityEntity save(Long userId){
        UserLoginActivityEntity userLoginActivityEntity = new UserLoginActivityEntity();
        userLoginActivityEntity.setUserId(userId);
        userLoginActivityEntity.setActivityDate(LocalDate.now());
        userLoginActivityEntity.setFirstLoginAt(LocalTime.now());
        userLoginActivityEntity.setLastLoginAt(LocalTime.now());
        return userLoginActivityRepo.save(userLoginActivityEntity);
    }
}
