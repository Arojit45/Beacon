package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserEntity;
import com.beacon.beaconuser.entity.UserStatisticsEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserStatisticsEntityRepo extends JpaRepository<UserStatisticsEntity,Long> {
    UserStatisticsEntity getUserStatisticsEntitiesByUserId(Long id);

    UserStatisticsEntity findUserStatisticsEntitiesByUserId(Long userId);
}
