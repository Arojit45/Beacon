package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.RunFinalResponseDto;
import com.beacon.codeservice.submission.dto.RunReqDto;
import com.beacon.codeservice.submission.dto.RunResultResDto;

public interface IRunCodeService {
    public RunFinalResponseDto runSubmission(String user_email, RunReqDto runReqDto);
}
