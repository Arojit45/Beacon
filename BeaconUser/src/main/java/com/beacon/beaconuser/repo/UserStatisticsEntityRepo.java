package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.dto.UsersInfoForLeaderBoardDto;
import com.beacon.beaconuser.entity.UserEntity;
import com.beacon.beaconuser.entity.UserStatisticsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface UserStatisticsEntityRepo extends JpaRepository<UserStatisticsEntity,Long> {
    UserStatisticsEntity getUserStatisticsEntitiesByUserId(Long id);
    UserStatisticsEntity findUserStatisticsEntitiesByUserId(Long userId);
    @Query("""
    SELECT new com.beacon.beaconuser.dto.UsersInfoForLeaderBoardDto(
        COALESCE(u.displayName, u.username),
        s.rank,
        s.totalProblemsSolved
    )
    FROM UserStatisticsEntity s, UserEntity u
    WHERE s.userId = u.id
    ORDER BY s.rank ASC""")
    List<UsersInfoForLeaderBoardDto> getAllUsersInfo();
}
