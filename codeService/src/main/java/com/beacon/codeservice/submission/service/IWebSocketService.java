package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.SubmissionExecuteResDto;

public interface IWebSocketService {
    void sendResult(String username, SubmissionExecuteResDto submissionExecuteResDto);
}
