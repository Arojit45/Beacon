package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.exception.handler.GlobalExceptionHandler;
import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.exception.ExecutionException;
import com.beacon.codeservice.judge0.mapper.JudgeOMapper;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import com.beacon.codeservice.submission.service.ISubmissionService;
import com.beacon.codeservice.submission.service.impl.SaveSubmissiontestResultServeice;
import com.beacon.codeservice.submission.service.impl.SubmissionFinalResult;
import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Validated
@Transactional(readOnly = true)
@Slf4j
public class ExecutorSubmissionService implements IExecutorService {
    private final Judge0Config judge0Config;
    private final JudgeOMapper judgeOMapper;
    private final RestClient restClient;
    private final SubmissionTestResultRepo submissionTestResultRepo;
    private final SubmissionMapper submissionMapper;
    @Value("${judge0.api.url}")
    private String baseUrl;
    private SubmissionTestResult_Status status;
    private final SubmissionFinalResult submissionFinalResult;
    private final SubmissionRepo submissionRepo;
    private final SaveSubmissiontestResultServeice saveSubmissiontestResultServeice;

    @Override
    public List<SubmissionTestResult> executeCode(List<ExecutorReqDto> executorReqDtoList, Submission savedSubmission){
        ObjectMapper objectMapper = new ObjectMapper();
        //change the List into Json format
        List<TestCase> testCases = executorReqDtoList.stream().map(ExecutorReqDto::testCase).toList();
        //there is a Race Condition occure so save the Entity of submissionTestResult first
        List<JudgeTokenResDto> judgeTokenResDto = List.of();
        List<JudgeSubmissionsResDto> judgeSubmissionsResDto = judgeOMapper.mapToJudgeSubmissionResDto(judgeTokenResDto,testCases);
        //Break the SOLID FIRST PRINCIPLE
        List<SubmissionTestResult> submissionTestResults =  judgeSubmissionsResDto.stream().map(result ->
                submissionMapper.mapToSubmissionTestResultEntity(result,savedSubmission)).toList();
        //make a Separate Service which confirm that the submission is commit in DB
        List<SubmissionTestResult> results = saveSubmissiontestResultServeice.SaveSubmissionTest(submissionTestResults);
        //submit code
        List<JudgeReqDto> judgeReqDtos = judgeOMapper.mapToJudgeReqDtos(executorReqDtoList,results);
        String judgeReqList = objectMapper.writeValueAsString(new SubmissionFormatReqDto(judgeReqDtos));
        List<JudgeResDto> submissionsResDtoList = restClient.post()
                .uri("http://localhost:2358/submissions/batch?base64_encoded=true")
                .headers(httpHeaders -> httpHeaders.add("Content-Type","application/json"))
                .body(judgeReqList)
                .retrieve()
                .body(new ParameterizedTypeReference<List<JudgeResDto>>() {});

        return results;
    }

    @Transactional
    @Override
    public void process(JudgeTokenResDto judgeTokenResDto,Long resultId) {
        ///Set the status
        ///Updated submissionTest Result;
        SubmissionTestResult submissionTestResult = submissionTestResultRepo.findById(resultId)
                .orElseThrow(()-> new ResourceNotFoundException("Submission_Result Not Found of these Token"));
        submissionTestResult.setToken(judgeTokenResDto.token());
        submissionTestResult.setActualOutput(judgeTokenResDto.stdout());
        submissionTestResult.setExecutionTime(new BigDecimal(judgeTokenResDto.time()));
        submissionTestResult.setMemoryUsed(judgeTokenResDto.memory());
        SubmissionTestResult_Status status1 = submissionMapper.setStaus(judgeTokenResDto.status().description());
        submissionTestResult.setStatus(status1);
        SubmissionTestResult savedSubmission = submissionTestResultRepo.save(submissionTestResult);
        ///  After save one submissionTestResult change the value of Submission pending_count
        int currentCountOfPending = submissionRepo.updateSubmissionPending_countById(savedSubmission.getSubmission().getId());
        if(currentCountOfPending==0) {
            System.out.println("OK ALL TEST_RESULT DONE");
            List<SubmissionTestResult> submissionFinal = submissionTestResultRepo
                    .findSubmissionTestResultBySubmission_Id(submissionTestResult.getSubmission().getId());
            submissionFinalResult.FinalSubmissionResult(submissionFinal,submissionTestResult.getSubmission().getId());
        }
        return;
    }
}