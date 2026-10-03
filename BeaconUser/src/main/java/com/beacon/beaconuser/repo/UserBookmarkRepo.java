package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserBookmarkEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserBookmarkRepo extends JpaRepository<UserBookmarkEntity,Long> {
    UserBookmarkEntity findUserBookmarkEntitiesByProblemIdAndUserId(Long problem, String userId);
    void deleteUserBookmarkEntitiesByUserIdAndProblemId(String userId, Long problemId);
    void deleteUserBookmarkEntitiesByProblemIdAndUserId(Long problemId, String userId);
    @Query("""
    SELECT b.problemId
    FROM UserBookmarkEntity b
    WHERE b.userId = :userId
      AND b.problemId IN :problemIds
""")
    List<Long> findBookmarkedProblemIds(
            @Param("userId") String userId,
            @Param("problemIds") List<Long> problemIds
    );

    @Query("SELECT u.problemId FROM UserBookmarkEntity u WHERE u.userId=:userKeycloakId")
    List<Long> findUserBookmarkEntitiesByUserIdAndReturnProblemId(@Param("userKeycloakId") String userKeycloakId, Pageable pageable);
}
