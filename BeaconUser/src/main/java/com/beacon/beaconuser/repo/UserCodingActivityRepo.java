package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.entity.UserNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface UserCodingActivityRepo extends JpaRepository<UserCodingActivityEntity,Long> {

    @Query("SELECT u FROM UserCodingActivityEntity u WHERE u.userId=:userId AND u.activityDate >= :monthAgo AND u.activityDate <= :today")
    List<UserCodingActivityEntity> findAllUserCodingActivityEntity(@Param("userId") Long userId,
                                                                   @Param("monthAgo") LocalDate monthAgo,
                                                                   @Param("today") LocalDate today);
}
