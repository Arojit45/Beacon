package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubmissionRepo extends JpaRepository<Submission,Long> {
    List<Submission> findSubmissionByProblem_Id(Long problemId);
    List<Submission> findSubmissionByUser(String userId);
    Optional<Submission> findSubmissionByIdAndUser(Long id, String userEmail);

    Optional<Object> findSubmissionById(Long id);
}
