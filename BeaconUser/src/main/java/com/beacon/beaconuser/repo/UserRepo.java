package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.dto.UsersInfoForLeaderBoardDto;
import com.beacon.beaconuser.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface UserRepo extends JpaRepository<UserEntity,Long> {
    UserEntity findUserEntitiesByEmail(String email);

    UserEntity findUserEntitiesByKeycloakUserId(String keycloakUserId);
}
