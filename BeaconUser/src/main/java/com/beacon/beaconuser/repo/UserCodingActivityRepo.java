package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.dto.ProfileSubmissionView;
import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.entity.UserNoteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface UserCodingActivityRepo extends JpaRepository<UserCodingActivityEntity,Long> {

    @Query("SELECT u.activityDate FROM UserCodingActivityEntity u WHERE u.userId=:userId AND u.activityDate >= :start AND u.activityDate <= :today ORDER BY u.activityDate DESC")
    List<LocalDate> findAllUserCodingActivityEntity(@Param("userId") Long userId,
                                                                   @Param("start") LocalDate ago,
                                                                   @Param("today") LocalDate today);

    @Query("SELECT new com.beacon.beaconuser.dto.ProfileSubmissionView(u.submissionCount,u.activityDate) FROM UserCodingActivityEntity u WHERE u.userId=:userId AND u.activityDate >= :start AND u.activityDate <= :today")
    List<ProfileSubmissionView> findAllUserCodingActivityForSubmissionView(@Param("userId") Long userId,
                                                                           @Param("start") LocalDate ago,
                                                                           @Param("today") LocalDate today);

    UserCodingActivityEntity findUserCodingActivityEntitiesByUserIdAndActivityDate(Long userId, LocalDate activityDate);
    @Modifying
    @Query(value = """
    INSERT INTO user_coding_activity
    (
        user_id,
        activity_date,
        submission_count,
        accepted_count,
        problem_solved_count,
        created_at,
        created_by
    )
    VALUES
    (
        :userId,
        :activityDate,
        :submissionCount,
        :acceptedCount,
        :problemSolvedCount,
        CURRENT_TIMESTAMP,
        :createdBy
    )
    ON CONFLICT (user_id, activity_date)
    DO UPDATE SET
        submission_count =
            GREATEST(
                user_coding_activity.submission_count,
                EXCLUDED.submission_count
            ),

        accepted_count =
            GREATEST(
                user_coding_activity.accepted_count,
                EXCLUDED.accepted_count
            ),

        problem_solved_count =
            GREATEST(
                user_coding_activity.problem_solved_count,
                EXCLUDED.problem_solved_count
            ),

        updated_at = CURRENT_TIMESTAMP
    """, nativeQuery = true)
    void upsertActivity(
            @Param("userId") Long userId,
            @Param("activityDate") LocalDate activityDate,
            @Param("submissionCount") Integer submissionCount,
            @Param("acceptedCount") Integer acceptedCount,
            @Param("problemSolvedCount") Integer problemSolvedCount,
            @Param("createdBy") String createdBy
    );
}
