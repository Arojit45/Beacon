package com.beacon.beacontai.repo;

import com.beacon.beacontai.entity.TeacherConversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeacherConversationRepo extends JpaRepository<TeacherConversation,Long> {
    TeacherConversation findTeacherConversationByUserIdAndProblemId(String userId, Long problemId);
}
