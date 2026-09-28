package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SubmissionRepo extends JpaRepository<Submission,Long> {
    List<Submission> findSubmissionByProblem_Id(Long problemId);
    List<Submission> findSubmissionByUser(String userId);
    Optional<Submission> findSubmissionByIdAndUser(Long id, String userEmail);
    Optional<Object> findSubmissionById(Long id);


    @Query("SELECT s.Pending_count FROM Submission s WHERE s.id=:id")
    int getPending_count(@Param("id") Long submissionId);

    @Modifying
    @Query("UPDATE Submission s SET s.status= :status WHERE s.id=:id ")
    int updateSubmissionById(@Param("id") Long submission_id, @Param("status")SubmissionStatus status);

    @Query(value = "UPDATE submissions SET pending_count = pending_count-1 WHERE id =:id RETURNING pending_count",nativeQuery = true)
    Integer updateSubmissionPending_countById(@Param("id") Long id);

    @Query("SELECT s FROM Submission s WHERE s.problem.id=:id AND s.user=:email")
    List<Submission> findSubmissionByProblemIdAndUserEmail(@Param("id") Long problemId,@Param("email") String email);
}
