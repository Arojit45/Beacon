package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.repo.UserCodingActivityRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class UserCodingActivityDBServices {
    private final UserCodingActivityRepo userCoadingActivityRepo;
    @Transactional
    public UserCodingActivityEntity save(Long userId){
        UserCodingActivityEntity userCodingActivityEntity = new UserCodingActivityEntity();
        userCodingActivityEntity.setUserId(userId);
        userCodingActivityEntity.setActivityDate(LocalDate.now());
        userCodingActivityEntity.setAcceptedCount(0);
        userCodingActivityEntity.setSubmissionCount(0);
        userCodingActivityEntity.setProblemSolvedCount(0);
        return userCoadingActivityRepo.save(userCodingActivityEntity);
    }
}
