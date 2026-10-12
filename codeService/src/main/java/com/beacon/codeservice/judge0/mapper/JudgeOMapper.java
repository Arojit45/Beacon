package com.beacon.codeservice.judge0.mapper;

import com.beacon.codeservice.judge0.constant.ApplicationConstant;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.exception.ExecutionException;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Component
public class JudgeOMapper {
    @Value("${judge0.api.callbackUrl}")
    private String callbackUrl;
    public List<JudgeReqDto> mapToJudgeReqDtos(List<ExecutorReqDto> executorReqDtoList, List<SubmissionTestResult> submit){
        System.out.println("CALLBACK URL:"+callbackUrl);
        List<JudgeReqDto> request = executorReqDtoList.stream().map(executorReqDto->{
            int LANG_ID = getLangId(executorReqDto);
            String ExpectedOutput=executorReqDto.testCase().getExpectedOutput();
            String encodedExpectedOutput = ExpectedOutput==null?null
                    :Base64.getEncoder().
                    encodeToString(ExpectedOutput.getBytes(StandardCharsets.UTF_8));
            JudgeReqDto judgeReqDto = new JudgeReqDto();
            judgeReqDto.setSource_code(Base64.getEncoder().encodeToString(executorReqDto.source_code().getBytes()));
            judgeReqDto.setLanguage_id(LANG_ID);
            judgeReqDto.setStdin(Base64.getEncoder().encodeToString(executorReqDto.testCase().getInput().getBytes()));
            judgeReqDto.setCallback_url(callbackUrl);
            judgeReqDto.setExpected_output(encodedExpectedOutput);
            judgeReqDto.setCpu_time_limit(executorReqDto.testCase().getProblem().getTimeLimit());
            judgeReqDto.setMemory_limit(executorReqDto.testCase().getProblem().getMemoryLimit());
            return judgeReqDto;
        }).toList();
        if(request.size()!=submit.size()) throw new RuntimeException("JudgeReqDto is not same size as submit(Testcases)");
        for(int i=0;i<submit.size();i++){
            String updated_callback = callbackUrl+"/"+submit.get(i).getId();
            System.out.println("Updated: "+updated_callback);
            request.get(i).setCallback_url(updated_callback);
        }
        return request;
    }

    private static int getLangId(ExecutorReqDto executorReqDto) {
        int LANG_ID = 0;
        if(Objects.equals(executorReqDto.language(), "JAVA")) LANG_ID = ApplicationConstant.LANGUAGE_JAVA_ID;
        else if(Objects.equals(executorReqDto.language(), "C")) LANG_ID = ApplicationConstant.LANGUAGE_C_ID;
        else if(Objects.equals(executorReqDto.language(), "CPP")) LANG_ID = ApplicationConstant.LANGUAGE_CPP_ID;
        else if(Objects.equals(executorReqDto.language(), "PYTHON")) LANG_ID = ApplicationConstant.LANGUAGE_PYTHON_ID;
        else if(Objects.equals(executorReqDto.language(), "JAVASCRIPT")) LANG_ID=ApplicationConstant.LANGUAGE_JAVASCRIPT_ID;
        else if(Objects.equals(executorReqDto.language(), "ASSEMBLY"))LANG_ID = ApplicationConstant.LANGUAGE_ASSEMBLY_ID;
        if(LANG_ID==0) try {
            throw new IllegalAccessException("UnSupported Language"+ executorReqDto.language());
        } catch (IllegalAccessException e) {
            throw new RuntimeException(e);
        }
        return LANG_ID;
    }

    public List<JudgeSubmissionsResDto> mapToJudgeSubmissionResDto(List<JudgeTokenResDto> judgeTokenResDtoList, List<TestCase> testCases) {
        return testCases.stream().map(res -> {
            JudgeSubmissionsResDto judgeSubmissionsResDto = new JudgeSubmissionsResDto();
            judgeSubmissionsResDto.setToken(null);
            judgeSubmissionsResDto.setStatus(null);
            judgeSubmissionsResDto.setStderr(null);
            judgeSubmissionsResDto.setStdout(null);
            judgeSubmissionsResDto.setExecution_memory(null);
            judgeSubmissionsResDto.setExecution_time(null);
            judgeSubmissionsResDto.setExpected_output(null);
            judgeSubmissionsResDto.setTestcase(res);
            return judgeSubmissionsResDto;
        }).toList();
    }

}
