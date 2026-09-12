package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Optional;

public interface SubmissionTestResultRepo extends JpaRepository<SubmissionTestResult,Long> {

    @Query("SELECT t FROM SubmissionTestResult t WHERE t.token=:token")
    Optional<SubmissionTestResult> searchSubmissionTestByToken(@RequestParam String token);
}
