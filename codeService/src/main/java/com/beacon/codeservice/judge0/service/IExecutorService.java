package com.beacon.codeservice.judge0.service;

import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;

import java.util.List;

public interface IExecutorService {
    public List<JudgeSubmissionsResDto> executeCode(List<ExecutorReqDto> executorReqDtoList);
}
