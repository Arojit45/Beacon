package com.beacon.beaconuser.repo;

import com.beacon.beaconuser.entity.UserNoteEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserNoteRepo extends JpaRepository<UserNoteEntity,Long> {
    UserNoteEntity findUserNoteEntitiesByUserIdAndProblemId(String userId, Long problemId);
    @Query("SELECT u FROM UserNoteEntity u WHERE u.userId=:userKeycloakId")
    List<UserNoteEntity> findUserNotesEntitiesByUserId(@Param("userKeycloakId") String userKeycloakId, Pageable pageable);

    int deleteByIdAndUserId(Long id, String userId);

    int deleteUserNoteEntitiesByProblemIdAndUserId(Long problemId, String userId);
}
