package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.Enum.ExecutionType;
import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.mapper.JudgeOMapper;
import com.beacon.codeservice.judge0.mapper.RunJudgeOMapper;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.judge0.service.utils.PairUserAndReference;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import com.beacon.codeservice.submission.service.implSubmission.submissionServices.SubmissionEntityDBService;
import com.beacon.codeservice.submission.service.implSubmission.submissionTestResultServices.SubmissionTestResultDBServeice;
import com.beacon.codeservice.submission.service.implSubmission.SubmissionFinalResult;
import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import javax.sound.midi.Soundbank;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
@Validated
@Slf4j
public class ExecutorSubmissionService implements IExecutorService {
    private final Judge0Config judge0Config;
    private final JudgeOMapper judgeOMapper;
    private final RunJudgeOMapper runJudgeOMapper;
    private final RestClient restClient;
    private final SubmissionTestResultRepo submissionTestResultRepo;
    private final SubmissionMapper submissionMapper;
    @Value("${judge0.api.url}")
    private String baseUrl;
    @Value("${application.run_code_maxPolling_time}")
    private Long max_polling_time;
    @Value("${judge0.api.base}")
    private String JUDGE_BASE_URL;
    private SubmissionTestResult_Status status;
    private final SubmissionFinalResult submissionFinalResult;
    private final SubmissionTestResultDBServeice submissionTestResultDBServeice;
    private final SubmissionEntityDBService submissionEntityDBService;
    private final SubmissionRepo submissionRepo;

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
        List<SubmissionTestResult> results = submissionTestResultDBServeice.SaveSubmissionTest(submissionTestResults);
        //submit code

        List<JudgeReqDto> judgeReqDtos = judgeOMapper.mapToJudgeReqDtos(executorReqDtoList,results);
        String judgeReqList = objectMapper.writeValueAsString(new SubmissionFormatReqDto(judgeReqDtos));
        List<JudgeResDto> submissionsResDtoList = restClient.post()
                .uri(JUDGE_BASE_URL+"/submissions/batch?base64_encoded=true")
                .headers(httpHeaders -> httpHeaders.add("Content-Type","application/json"))
                .body(judgeReqList)
                .retrieve()
                .body(new ParameterizedTypeReference<List<JudgeResDto>>() {});
        results.forEach(result -> log.debug("Token: {}",result.getToken()));
        return results;
    }

    @Override
    public void process(JudgeTokenResDto judgeTokenResDto, UUID resultId) {
        ///Set the status
        ///Updated submissionTest Result;
        System.out.println("COME TO PROCESS");
        SubmissionTestResult submissionTestResult = submissionTestResultRepo.findSubmissionTestResultById(resultId)
                .orElseThrow(()-> new ResourceNotFoundException("Submission_Result Not Found of this UUID"));
        Long submissionId = submissionTestResult.getSubmission().getId();
        int UpdateIfPending = submissionTestResultDBServeice.updateSubmissionTestResult(
                submissionTestResult.getId(),
                submissionMapper.setStaus(judgeTokenResDto.status().description()),judgeTokenResDto,submissionId);
        if(UpdateIfPending==0){
            System.out.println("No Duplicate Update");
            return;
        }
        int Pending_Count = submissionRepo.getPending_count(submissionId);
        if(Pending_Count==0) {
            List<SubmissionTestResult> submissionFinal = submissionTestResultRepo
                    .findSubmissionTestResultBySubmission_Id(submissionTestResult.getSubmission().getId());
            System.out.println("FROM EXECUTION_SUBMISSION_SERVICE");
            submissionFinal.forEach(result -> System.out.println(result.getExecutionTime()));
            submissionFinalResult.FinalSubmissionResult(submissionFinal,submissionTestResult.getSubmission().getId());
        }
    }

    @Override
    public Map<Integer, PairUserAndReference> runCode(List<RunJudgeReqDto> judgeRequests,List<RunRequestMeta> metadata) {
        ObjectMapper objectMapper = new ObjectMapper();
        //Execute Run Flow
        String judgeReqList = objectMapper.writeValueAsString(new RunFormatReqDto(judgeRequests));
        List<JudgeResDto> results = restClient.post()
                .uri(JUDGE_BASE_URL+"/submissions/batch?base64_encoded=true")
                .headers(httpHeaders -> httpHeaders.add("Content-Type","application/json"))
                .body(judgeReqList)
                .retrieve()
                .body(new ParameterizedTypeReference<List<JudgeResDto>>() {});
        //map the token with Metadata And return
        Map<String, RunRequestMeta> tokenMap = getStringRunRequestMetaMap(metadata, results);
        //pollRequest
        List<RunJudgeTokenResDto> tokenResult;
        long maxWaitMillis = max_polling_time; // 5 seconds total max wait
        long startTime = System.currentTimeMillis();
        //convert token into set which remove the duplicate issue also
        Set<String> tokens = new HashSet<>();
        results.forEach(res->tokens.add(res.token()));
        while(true){
            long currTime = System.currentTimeMillis()-startTime;
            long remainingTime = maxWaitMillis-currTime;
            tokenResult = getBatchResults(tokens);
            if(tokenResult==null) throw new RuntimeException("TokenResult Never be Null");
            boolean isAllFinish = tokenResult.stream().noneMatch(
                    res->res.status().id()==2 ||
                            res.status().id()==1);
            if(isAllFinish) break;
            if(remainingTime<=0) throw new RuntimeException("RemaningTime Excced :TryAgain");
            try {
                Thread.sleep(Math.min(200,remainingTime));
            } catch (InterruptedException e) {
                throw new RuntimeException(e);
            }
        }
        //All Tokens Results is Collected
        //Map all the result with each Testcase as User and Reference
        Map<Integer, PairUserAndReference> finalResult = new HashMap<>();
        for(RunJudgeTokenResDto runJudgeTokenResDto:tokenResult){
            RunRequestMeta runRequestMeta = tokenMap.get(runJudgeTokenResDto.token());
            PairUserAndReference pair = finalResult.computeIfAbsent(
                    runRequestMeta.testCaseIndex(),key->new PairUserAndReference());
            if (runRequestMeta.executionType() == ExecutionType.USER) {
                String stderrUs = null;
                String stdoutUs = null;
                String rawStderr = runJudgeTokenResDto.stderr();
                if (rawStderr != null) {
                    String cleanStderr = rawStderr.replaceAll("\\s", "");
                    if (!cleanStderr.isEmpty()) {
                        stderrUs = new String(Base64.getMimeDecoder().decode(cleanStderr), StandardCharsets.UTF_8);
                    }
                }
                String rawStdout = runJudgeTokenResDto.stdout();
                if (rawStdout != null) {
                    String cleanStdout = rawStdout.replaceAll("\\s", "");
                    if (!cleanStdout.isEmpty()) {
                        stdoutUs = new String(Base64.getMimeDecoder().decode(cleanStdout), StandardCharsets.UTF_8);
                    }
                }
                RunJudgeTokenResDto updated = new RunJudgeTokenResDto(
                        stdoutUs,
                        runJudgeTokenResDto.time(),
                        runJudgeTokenResDto.memory(),
                        runJudgeTokenResDto.token(),
                        stderrUs,
                        runJudgeTokenResDto.status()
                );
                pair.setUser_result(updated);
            }

            if (runRequestMeta.executionType() == ExecutionType.REFERENCE) {
                String stderrRef = null;
                String stdoutRef = null;
                String rawStderr = runJudgeTokenResDto.stderr();
                if (rawStderr != null) {
                    String cleanStderr = rawStderr.replaceAll("\\s", "");
                    if (!cleanStderr.isEmpty()) {
                        stderrRef = new String(Base64.getMimeDecoder().decode(cleanStderr), StandardCharsets.UTF_8);
                    }
                }
                String rawStdout = runJudgeTokenResDto.stdout();
                if (rawStdout != null) {
                    String cleanStdout = rawStdout.replaceAll("\\s", "");
                    if (!cleanStdout.isEmpty()) {
                        stdoutRef = new String(Base64.getMimeDecoder().decode(cleanStdout), StandardCharsets.UTF_8);
                    }
                }
                RunJudgeTokenResDto updated = new RunJudgeTokenResDto(
                        stdoutRef,
                        runJudgeTokenResDto.time(),
                        runJudgeTokenResDto.memory(),
                        runJudgeTokenResDto.token(),
                        stderrRef,
                        runJudgeTokenResDto.status()
                );
                pair.setReference_result(updated);
            }

        }
        return finalResult;
    }

    private static @NonNull Map<String, RunRequestMeta> getStringRunRequestMetaMap(List<RunRequestMeta> metadata, List<JudgeResDto> results) {
        Map<String, RunRequestMeta> tokenMap = new HashMap<>();
        //Edge Case
        if (results.size() != metadata.size()) {
            throw new IllegalStateException(
                    "Judge0 returned " + results.size() +
                            " results for " + metadata.size() + " requests"
            );
        }
        for (int i = 0; i < results.size(); i++) {
            String token = results.get(i).token();
            RunRequestMeta meta = metadata.get(i);
            tokenMap.put(token, meta);
        }
        return tokenMap;
    }

    private List<RunJudgeTokenResDto> getBatchResults(Set<String> tokens) {
        String tokenString = String.join(",", tokens);
        RunFormatResDto runFormatResDto = restClient.get()
                .uri(baseUrl + "?tokens=" + tokenString + "&base64_encoded=true")
                .headers(httpHeaders -> httpHeaders.add("Content-Type","application/json"))
                .retrieve()
                .body(new ParameterizedTypeReference<RunFormatResDto>() {});
        if(runFormatResDto==null) throw new RuntimeException("Token Result Never be Null");
        return runFormatResDto.submissions();
    }


}