package com.beacon.codeservice.judge0.service.impl;

import com.beacon.codeservice.judge0.WrapperDto.JudgeTokenResDto_List_Wrapper;
import com.beacon.codeservice.judge0.config.Judge0Config;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.exception.ExecutionException;
import com.beacon.codeservice.judge0.mapper.JudgeOMapper;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Validated
public class ExecutorService implements IExecutorService {
    private final Judge0Config judge0Config;
    private final JudgeOMapper judgeOMapper;
    private final RestClient restClient;
    @Value("${judge0.api.url}")
    private String baseUrl;

    @Override
    public List<JudgeSubmissionsResDto> executeCode(List<ExecutorReqDto> executorReqDtoList){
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
         String Url = "http://localhost:2358/submissions/batch"+"?tokens="+st.toString()+
                 "&base64_encoded=false"+
                 "&fields=token,stdout,stderr,status,time,memory,expected_output";
        System.out.println("Url String>>>>>>>>>>>>>>>"+Url);
         JudgeTokenResDto_List_Wrapper result = restClient.get()
                 .uri(Url)
                 .accept(MediaType.APPLICATION_JSON)
                 .retrieve()
                 .body(JudgeTokenResDto_List_Wrapper.class);
         List<JudgeTokenResDto> finalResult = result.submissions().stream().toList();
        System.out.println("finalResult.................................."+finalResult);
         if(finalResult==null) throw new ExecutionException("Execution error,Final Result Not found");
        return judgeOMapper.mapToJudgeSubmissionResDto(finalResult,testCases);
    }
}
