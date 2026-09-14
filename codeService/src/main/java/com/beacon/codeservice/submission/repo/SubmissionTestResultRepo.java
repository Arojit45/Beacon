package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Optional;

public interface SubmissionTestResultRepo extends JpaRepository<SubmissionTestResult,Long> {


    @Query("SELECT t FROM SubmissionTestResult t WHERE t.token=:token")
    Optional<SubmissionTestResult> searchSubmissionTestByToken(@RequestParam String token);

    @Query("SELECT CASE WHEN COUNT(s)==0 THEN TRUE ELSE FALSE END FROM SubmissionTestResult s WHERE s.submission.id=: submissionId AND s.status=:status")
    boolean areAllTestResultsCompleted(@Param("submissionId") Long submissionId,
                                          @Param("status") SubmissionTestResult_Status status);

    List<SubmissionTestResult> findSubmissionTestResultBySubmission_Id(Long submissionId);
}
