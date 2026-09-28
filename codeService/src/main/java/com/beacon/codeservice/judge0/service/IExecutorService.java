package com.beacon.codeservice.judge0.service;

import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.service.utils.PairUserAndReference;
import com.beacon.codeservice.submission.dto.ExecutionReqDto;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface IExecutorService {
    public List<SubmissionTestResult> executeCode(List<ExecutorReqDto> executorReqDtoList, Submission savedSubmission);
    void process(JudgeTokenResDto judgeTokenResDto, UUID resultId);
    public Map<Integer, PairUserAndReference> runCode(List<RunJudgeReqDto> judgeReqDtos, List<RunRequestMeta> metadata);
}
