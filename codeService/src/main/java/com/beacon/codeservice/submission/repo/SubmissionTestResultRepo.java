package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionTestResultRepo extends JpaRepository<SubmissionTestResult,Long> {
}
