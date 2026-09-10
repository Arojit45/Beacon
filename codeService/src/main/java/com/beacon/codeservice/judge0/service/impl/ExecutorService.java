package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.exception.ExecutionException;
import com.beacon.codeservice.judge0.mapper.JudgeOMapper;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.submission.dto.ExecutionReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Validated
public class ExecutorService implements IExecutorService {
    private final Judge0Config judge0Config;
    private final JudgeOMapper judgeOMapper;
    private final RestClient restClient;

    @Override
    public List<JudgeSubmissionsResDto> executeCode(List<ExecutorReqDto> executorReqDtoList){
        List<JudgeReqDto> judgeReqList = judgeOMapper.mapToJudgeReqDtos(executorReqDtoList);
        List<TestCase> testCases = executorReqDtoList.stream().map(ExecutorReqDto::testCase).toList();
        //submit code
        List<JudgeResDto> submissionsResDtoList = restClient.post()
                .uri("${/submissions/batch{?base64_encoded}}")
                .body(judgeReqList)
                .retrieve()
                .body(new ParameterizedTypeReference<List<JudgeResDto>>() {});
        assert submissionsResDtoList != null;
        System.out.println(submissionsResDtoList.isEmpty());
        //Collecting Token
        List<JudgeResDto> judgeResDtoList = new ArrayList<>();
        if(submissionsResDtoList!=null) {
         judgeResDtoList = submissionsResDtoList.stream().map(res -> {
                return new JudgeResDto(res.token());
            }).toList();
        }
        //Now collecting result with token
        StringBuilder st = new StringBuilder();
         judgeResDtoList.forEach(tokens->{
            st.append(tokens.token()).append(",");
        });
         //so last ',' remove
         st.deleteCharAt(st.length()-1);
         JudgeSubmissionsResDto judgeSubmissionsResDto;
         String Url = "/submissions/batch"+"?tokens="+st.toString()+
                 "&base64_encoded=true"+
                 "&fields=token,stdout,stderr,status,time,memory,expected_output";
         List<JudgeTokenResDto> finalResult = restClient.get()
                 .uri(Url)
                 .retrieve()
                 .body(new ParameterizedTypeReference<List<JudgeTokenResDto>>() {});
         if(finalResult==null) throw new ExecutionException("Execution error,Final Result Not found");
        return judgeOMapper.mapToJudgeSubmissionResDto(finalResult,testCases);
    }
}
