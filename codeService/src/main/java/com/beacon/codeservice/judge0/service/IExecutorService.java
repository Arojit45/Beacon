package com.beacon.codeservice.judge0.service;

import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;

public interface IExecutorService {
    public JudgeSubmissionsResDto executeCode(JudgeReqDto judgeReqDto);
}
