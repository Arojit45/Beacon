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

    @Override
    public List<SubmissionTestResult> executeCode(List<ExecutorReqDto> executorReqDtoList, Submission savedSubmission){
        ObjectMapper objectMapper = new ObjectMapper();
        //change the List into Json format
        List<JudgeReqDto> judgeReqDtos = judgeOMapper.mapToJudgeReqDtos(executorReqDtoList);
        String judgeReqList = objectMapper.writeValueAsString(new SubmissionFormatReqDto(judgeReqDtos));
        List<TestCase> testCases = executorReqDtoList.stream().map(ExecutorReqDto::testCase).toList();
        //submit code
        List<JudgeResDto> submissionsResDtoList = restClient.post()
                .uri("http://localhost:2358/submissions/batch?base64_encoded=true")
                .headers(httpHeaders -> httpHeaders.add("Content-Type","application/json"))
                .body(judgeReqList)
                .retrieve()
                .body(new ParameterizedTypeReference<List<JudgeResDto>>() {});
         if(submissionsResDtoList==null) throw new ExecutionException("Execution error,Final Result Not found");
         //convert the token with testCases into
        List<JudgeTokenResDto> judgeTokenResDto = submissionsResDtoList.stream().map(res->{
            return new JudgeTokenResDto(null,
                    null,null,null,res.token(),null,null);
        }).toList();
        List<JudgeSubmissionsResDto> judgeSubmissionsResDto = judgeOMapper.mapToJudgeSubmissionResDto(judgeTokenResDto,testCases);
        //Break the SOLID FIRST PRINCIPLE
        List<SubmissionTestResult> submissionTestResults =  judgeSubmissionsResDto.stream().map(result ->
                submissionMapper.mapToSubmissionTestResultEntity(result,savedSubmission)).toList();
        return submissionTestResultRepo.saveAll(submissionTestResults);
    }

    @Transactional
    @Override
    public void process(JudgeTokenResDto judgeTokenResDto) {
        //Set the status
        //Updated submissionTest Result;
        SubmissionTestResult submissionTestResult = submissionTestResultRepo
                .searchSubmissionTestByToken(judgeTokenResDto.token())
                .orElseThrow(()-> new ResourceNotFoundException("Submission_Result Not Found of these Token"));
        submissionTestResult.setActualOutput(judgeTokenResDto.stdout());
        submissionTestResult.setExecutionTime(new BigDecimal(judgeTokenResDto.time()));
        submissionTestResult.setMemoryUsed(judgeTokenResDto.memory());
        SubmissionTestResult_Status status1 = submissionMapper.setStaus(judgeTokenResDto.status().description());
        submissionTestResult.setStatus(status1);
        submissionTestResultRepo.save(submissionTestResult);
        //find The Problem Id
        if(submissionTestResultRepo.areAllTestResultsCompleted(
                submissionTestResult.getSubmission().getId(), SubmissionTestResult_Status.PENDING)) {
            System.out.println("OK ALL TEST_RESULT DONE");
            List<SubmissionTestResult> submissionFinal = submissionTestResultRepo
                    .findSubmissionTestResultBySubmission_Id(submissionTestResult.getSubmission().getId());
            submissionFinalResult.FinalSubmissionResult(submissionFinal,submissionTestResult.getSubmission().getId());
        }
        return;
    }
}