package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserBookmarkEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserBookmarkRepo extends JpaRepository<UserBookmarkEntity,Long> {
}
