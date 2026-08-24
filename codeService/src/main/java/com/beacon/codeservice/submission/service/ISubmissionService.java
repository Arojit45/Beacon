package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.testCase.dto.TestReqDto;

import java.util.List;

public interface ISubmissionService {
    public SubmissionExecuteResDto createSubmission(Long userid, SubmissionReqDto submissionReqDto);
    public SubmissionResDto getSubmission(Long submissionId);
    public List<SubmissionUserProfileView> getAllSubmission(Long userId);
    public List<SubmissionResDto> getAllSubmissionOfProblem(Long problemId);
    public RunResultResDto runSubmission(Long userId, RunReqDto runReqDto);
}
