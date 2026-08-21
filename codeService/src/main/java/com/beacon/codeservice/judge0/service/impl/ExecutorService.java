package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ExecutorService implements IExecutorService {
    private final Judge0Config judge0Config;
    public JudgeSubmissionsResDto executeCode(JudgeReqDto judgeReqDto){
        
    }
}
