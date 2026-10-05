package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.asyncUpdate.dto.ProblemInfoOfUserStats;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.dto.TopicStatDto;
import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SubmissionRepo extends JpaRepository<Submission,Long> {
    List<Submission> findSubmissionByProblem_Id(Long problemId);
    List<Submission> findSubmissionByUser(String userId);
    List<Submission> findSubmissionByUser(String user, Pageable pageable);
    Optional<Submission> findSubmissionByIdAndUser(Long id, String userEmail);
    Optional<Object> findSubmissionById(Long id);


    @Query("SELECT s.Pending_count FROM Submission s WHERE s.id=:id")
    int getPending_count(@Param("id") Long submissionId);

    @Modifying
    @Query("UPDATE Submission s SET s.status= :status WHERE s.id=:id ")
    int updateSubmissionById(@Param("id") Long submission_id, @Param("status")SubmissionStatus status);

    @Query(value = "UPDATE submissions SET pending_count = pending_count-1 WHERE id =:id RETURNING pending_count",nativeQuery = true)
    Integer updateSubmissionPending_countById(@Param("id") Long id);

    @Query("SELECT s FROM Submission s WHERE s.problem.id=:id AND s.user=:email ORDER BY s.submittedAt DESC")
    List<Submission> findSubmissionByProblemIdAndUserEmail(@Param("id") Long problemId,@Param("email") String email);

    @Query("SELECT s FROM Submission s WHERE s.problem.id=:id AND s.user=:email ORDER BY s.submittedAt DESC")
    Submission findSubmissionByProblemId(@Param("id") Long problemId,@Param("email") String email);

    @Query("""
    SELECT new com.beacon.codeservice.submission.dto.TopicStatDto(
                                                      p.topic,
                                                      COUNT(DISTINCT s.problem.id)
                                                  )
                                                  FROM Submission s
                                                  JOIN s.problem p
                                                  WHERE s.user = :user_email
                                                    AND s.status = 'ACCEPTED'
                                                  GROUP BY p.topic
                                                  ORDER BY COUNT(DISTINCT s.problem.id) DESC
""")
    List<TopicStatDto> findTopTopics(
            @Param("user_email") String user_email,
            Pageable pageable
    );

    Long countSubmissionByUserAndStatus(String user, SubmissionStatus status);

    Long countSubmissionByUserAndSubmittedAtBetween(String user, LocalDateTime submittedAtAfter, LocalDateTime submittedAtBefore);

    @Query("""
    SELECT new com.beacon.codeservice.asyncUpdate.dto.ProblemInfoOfUserStats(
        COUNT(DISTINCT (CASE
            WHEN s.status = :status
            THEN s.problem.id
        END)),

        COUNT(DISTINCT (CASE
            WHEN s.status =:status
             AND s.problem.difficulty = com.beacon.codeservice.problem.Enum.Difficulty.EASY
            THEN s.problem.id
        END)),

        COUNT(DISTINCT (CASE
            WHEN s.status =:status
             AND s.problem.difficulty = com.beacon.codeservice.problem.Enum.Difficulty.MEDIUM
            THEN s.problem.id
        END)),

        COUNT(DISTINCT (CASE
            WHEN s.status =:status
             AND s.problem.difficulty = com.beacon.codeservice.problem.Enum.Difficulty.HARD
            THEN s.problem.id
        END)))
    FROM Submission s
    WHERE s.user = :user
""")
    ProblemInfoOfUserStats findUserSolvedStats(@Param("user") String email,@Param("status") SubmissionStatus status);

    Integer countSubmissionByUserAndSubmittedAt(String user, LocalDateTime submittedAt);
    Integer countSubmissionByUserAndSubmittedAtAndStatus(String user, LocalDateTime submittedAt, SubmissionStatus status);
    @Query("SELECT COUNT(DISTINCT s.problem.id) FROM Submission s WHERE s.user=:user AND s.submittedAt >= :start AND s.submittedAt < :end AND s.status = com.beacon.codeservice.submission.Enum.SubmissionStatus.ACCEPTED")
    Integer findTotalProblemSolveToday(@Param("user")String user,
                                       @Param("start") LocalDateTime start,
                                       @Param("end") LocalDateTime end
    );
}
