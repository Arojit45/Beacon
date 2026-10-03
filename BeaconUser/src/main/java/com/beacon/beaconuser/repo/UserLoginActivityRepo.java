package com.beacon.beaconuser.repo;


import com.beacon.beaconuser.entity.UserLoginActivityEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface UserLoginActivityRepo extends JpaRepository<UserLoginActivityEntity,Long> {
    int countUserLoginActivityEntitiesByUserIdAndActivityDateBetween(Long userId,LocalDate startDate,LocalDate endDate);
    UserLoginActivityEntity findUserLoginActivityEntityByUserIdAndActivityDate(Long userId, LocalDate activityDate);
}
