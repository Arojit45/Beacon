package com.beacon.codeservice.submission.repo;

import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepo extends JpaRepository<Submission,Long> {
}
