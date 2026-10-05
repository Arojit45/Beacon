package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.dto.ProfileSubmissionView;
import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.entity.UserNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface UserCodingActivityRepo extends JpaRepository<UserCodingActivityEntity,Long> {

    @Query("SELECT u.activityDate FROM UserCodingActivityEntity u WHERE u.userId=:userId AND u.activityDate >= :start AND u.activityDate <= :today")
    List<LocalDate> findAllUserCodingActivityEntity(@Param("userId") Long userId,
                                                                   @Param("start") LocalDate ago,
                                                                   @Param("today") LocalDate today);

    @Query("SELECT new com.beacon.beaconuser.dto.ProfileSubmissionView(u.submissionCount,u.activityDate) FROM UserCodingActivityEntity u WHERE u.userId=:userId AND u.activityDate >= :start AND u.activityDate <= :today")
    List<ProfileSubmissionView> findAllUserCodingActivityForSubmissionView(@Param("userId") Long userId,
                                                                           @Param("start") LocalDate ago,
                                                                           @Param("today") LocalDate today);

    UserCodingActivityEntity findUserCodingActivityEntitiesByUserIdAndActivityDate(Long userId, LocalDate activityDate);

}
