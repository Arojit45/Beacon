package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExecutorService implements IExecutorService {
    private final Judge0Config judge0Config;
    public List<JudgeSubmissionsResDto> executeCode(List<ExecutorReqDto> executorReqDtoList){
        System.out.println(executorReqDtoList);
        return null;
    }
}
