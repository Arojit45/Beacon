package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SaveSubmissiontestResultServeice {
    private final SubmissionTestResultRepo submissionTestResultRepo;
    @Transactional
    public List<SubmissionTestResult> SaveSubmissionTest(List<SubmissionTestResult> submissionTestResults){
       return submissionTestResultRepo.saveAll(submissionTestResults);
    }
}
