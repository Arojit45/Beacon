package com.beacon.codeservice.submission.service.impl.submissionServices;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubmissionEntityDBService {
    private final SubmissionRepo submissionRepo;
    @Transactional
    public Submission save(Submission submission){
        return submissionRepo.save(submission);
    }

    @Transactional
    public int updateSubmissionPending_count(Long submissionId){
       return submissionRepo.updateSubmissionPending_countById(submissionId);
    }
    @Transactional
    public int updateSubmission(Long submissionId, SubmissionStatus status){
        return submissionRepo.updateSubmissionById(submissionId,status);
    }
}
