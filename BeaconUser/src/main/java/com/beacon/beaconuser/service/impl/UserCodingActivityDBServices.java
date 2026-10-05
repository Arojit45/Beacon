package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.exception.handler.ResourceNotFoundException;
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
    public UserCodingActivityEntity save(UserCodingActivityEntity userCodingActivityEntity){
        return userCoadingActivityRepo.save(userCodingActivityEntity);
    }
    @Transactional
    public void update(Integer submissionCount,Integer acceptedCount,Integer problemSolvedCount,Long entity_id){
        UserCodingActivityEntity userCodingActivityEntity = userCoadingActivityRepo.findById(entity_id).orElseThrow(()->new ResourceNotFoundException("Not Found"));
        userCodingActivityEntity.setAcceptedCount(acceptedCount);
        userCodingActivityEntity.setProblemSolvedCount(problemSolvedCount);
        userCodingActivityEntity.setSubmissionCount(submissionCount);
    }
}
