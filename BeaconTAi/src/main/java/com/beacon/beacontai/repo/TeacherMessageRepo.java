package com.beacon.beacontai.repo;

import com.beacon.beacontai.entity.TeacherMessages;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeacherMessageRepo extends JpaRepository<TeacherMessages,Long> {
    List<TeacherMessages> findTop6ByConversation_ProblemIdAndConversation_UserIdOrderByCreatedAtDesc(Long conversation_problemId, String conversation_userId);
}
