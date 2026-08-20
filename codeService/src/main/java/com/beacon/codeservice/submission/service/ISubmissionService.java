package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.dto.SubmissionResDto;

public interface ISubmissionService {
    public SubmissionResDto createSubmission(Long userid,SubmissionReqDto submissionReqDto);
    public SubmissionResDto getSubmission(Long submissionId);
}
