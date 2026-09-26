package com.beacon.codeservice.submission.service.impl.submissionTestResultServices;

import com.beacon.codeservice.judge0.dto.JudgeTokenResDto;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubmissionTestResultDBServeice {
    private final SubmissionTestResultRepo submissionTestResultRepo;
    private final SubmissionMapper submissionMapper;
    private final SubmissionRepo submissionRepo;
    @Transactional
    public List<SubmissionTestResult> SaveSubmissionTest(List<SubmissionTestResult> submissionTestResults){
       return submissionTestResultRepo.saveAllAndFlush(submissionTestResults);
    }
    @Transactional
    public int updateSubmissionTestResult(UUID id,
                                          SubmissionTestResult_Status status,
                                          JudgeTokenResDto judgeTokenResDto,
                                          Long submissionId){
        String actualOutput = new String(Base64.getDecoder().decode(judgeTokenResDto.stdout().trim()),StandardCharsets.UTF_8);
        int submissionTestResult = submissionTestResultRepo.updateSubmissionTestResultIfPending(id,
                status,
                judgeTokenResDto.token(),
                actualOutput,
                new BigDecimal(judgeTokenResDto.time()),
                judgeTokenResDto.memory());
        //update submission Pending count
        submissionRepo.updateSubmissionPending_countById(submissionId);
        return submissionTestResult;
    }

}
