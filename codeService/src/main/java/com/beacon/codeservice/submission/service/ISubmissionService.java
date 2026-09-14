package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.testCase.dto.TestReqDto;

import java.util.List;

public interface ISubmissionService {
    public Long createSubmission(String user_email, SubmissionReqDto submissionReqDto);
    public SubmissionResDto getSubmission(Long submissionId);
    public List<SubmissionUserProfileView> getAllSubmission(String user_email);
    public List<SubmissionResDto> getAllSubmissionOfProblem(Long problemId);
    public RunResultResDto runSubmission(String user_email, RunReqDto runReqDto);
    public SubmissionResDto getSubmissionResult(Long submissionId);
}
