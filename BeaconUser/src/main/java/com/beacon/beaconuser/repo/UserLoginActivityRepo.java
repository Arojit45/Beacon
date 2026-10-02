package com.beacon.beaconuser.repo;


import com.beacon.beaconuser.entity.UserLoginActivityEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserLoginActivityRepo extends JpaRepository<UserLoginActivityEntity,Long> {
}
