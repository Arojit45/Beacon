package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserNoteRepo extends JpaRepository<UserNoteEntity,Long> {
}
