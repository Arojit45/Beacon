package com.beacon.codeservice.judge0.mapper;

import com.beacon.codeservice.judge0.constant.ApplicationConstant;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.submission.exception.LanguageNotFoundException;
import com.beacon.codeservice.testCase.entity.TestCase;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collector;
import java.util.stream.Collectors;

@Component
public class JudgeOMapper {
    public List<JudgeReqDto> mapToJudgeReqDtos(List<ExecutorReqDto> executorReqDtoList){
        return executorReqDtoList.stream().map(executorReqDto->{
            int LANG_ID = getLangId(executorReqDto);
            String ExpectedOutput=executorReqDto.testCase().getExpectedOutput();
            String encodedExpectedOutput = ExpectedOutput==null?null
                    :Base64.getEncoder().
                    encodeToString(ExpectedOutput.getBytes(StandardCharsets.UTF_8));
            return new JudgeReqDto(
                    Base64.getEncoder().encodeToString(executorReqDto.source_code().getBytes()),
                    LANG_ID,
                    Base64.getEncoder().encodeToString(executorReqDto.testCase().getInput().getBytes()),
                    encodedExpectedOutput,
                    executorReqDto.testCase().getProblem().getTimeLimit(),
                    executorReqDto.testCase().getProblem().getMemoryLimit());
        }).toList();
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
        List<JudgeSubmissionsResDto> judgeSubmissionsResDtos = judgeTokenResDtoList.stream().map(res -> {
            JudgeSubmissionsResDto judgeSubmissionsResDto = new JudgeSubmissionsResDto();
            judgeSubmissionsResDto.setToken(res.token());
            judgeSubmissionsResDto.setStatus(res.status());
            judgeSubmissionsResDto.setStderr(res.stderr());
            judgeSubmissionsResDto.setStdout(res.stdout());
            judgeSubmissionsResDto.setExecution_memory(Math.toIntExact(res.memory()));
            judgeSubmissionsResDto.setExecution_time(Integer.valueOf(res.time()));
            judgeSubmissionsResDto.setExpected_output(res.expected_output());
            return judgeSubmissionsResDto;
        }).toList();
        for(int i = 0;i<testCases.size();i++){
            JudgeSubmissionsResDto judgeSubmissionsResDto = judgeSubmissionsResDtos.get(i);
            judgeSubmissionsResDto.setTestcase(testCases.get(i));
        }
        return judgeSubmissionsResDtos;
    }

}
