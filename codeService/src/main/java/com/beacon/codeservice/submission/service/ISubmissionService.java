package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.dto.SubmissionExecuteResDto;
import com.beacon.codeservice.submission.dto.SubmissionResDto;
import com.beacon.codeservice.submission.dto.SubmissionUserProfileView;

import java.util.List;

public interface ISubmissionService {
    public SubmissionExecuteResDto createSubmission(Long userid, SubmissionReqDto submissionReqDto);
    public SubmissionResDto getSubmission(Long submissionId);
    public List<SubmissionUserProfileView> getAllSubmission(Long userId);
    public List<SubmissionResDto> getAllSubmissionOfProblem(Long problemId);
}
