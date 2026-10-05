package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.testCase.dto.TestReqDto;

import java.util.List;

public interface ISubmissionService {
    public Long createSubmission(String user_email, SubmissionReqDto submissionReqDto);
    public SubmissionCodeSpaceViewDto getSubmission(Long submissionId,String email);
    public List<SubmissionUserProfileView> getAllSubmission(String user_email);
    public List<GetSubmissionByProblemView> getAllSubmissionOfProblem(Long problemId,String email);
    public List<MySubmissionViewDto> getAllSubmissionOnMySubmissionView(String user_email,int pageNo,int pageLimit);
    public SubmissionResDto getSubmissionResult(Long submissionId);
}
