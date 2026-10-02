package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserLoginActivityEntity;
import com.beacon.beaconuser.entity.UserStatisticsEntity;
import com.beacon.beaconuser.repo.UserLoginActivityRepo;
import com.beacon.beaconuser.repo.UserStatisticsEntityRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;

@Component
@RequiredArgsConstructor
public class UserStatisticsDBServices {
    private final UserStatisticsEntityRepo userStatisticsEntityRepo;
    @Value("${user.value.rank}")
    private Integer rank;
    @Transactional
    public UserStatisticsEntity save(Long userId){
        UserStatisticsEntity userStatisticsEntity = new UserStatisticsEntity();
        userStatisticsEntity.setUserId(userId);
        userStatisticsEntity.setRank(rank);
        userStatisticsEntity.setCurrentStreak(0);
        userStatisticsEntity.setLongestStreak(0);
        userStatisticsEntity.setHardSolved(0L);
        userStatisticsEntity.setEasySolved(0L);
        userStatisticsEntity.setMediumSolved(0L);
        userStatisticsEntity.setTotalAccepted(0L);
        userStatisticsEntity.setTotalSubmissions(0L);
        userStatisticsEntity.setTotalProblemsSolved(0L);
        return userStatisticsEntityRepo.save(userStatisticsEntity);
    }
}
