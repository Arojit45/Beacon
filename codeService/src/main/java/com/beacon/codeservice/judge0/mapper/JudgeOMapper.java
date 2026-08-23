package com.beacon.codeservice.judge0.mapper;

import com.beacon.codeservice.judge0.constant.ApplicationConstant;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.submission.exception.LanguageNotFoundException;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collector;
import java.util.stream.Collectors;

@Component
public class JudgeOMapper {
    public List<JudgeReqDto> mapToJudgeReqDtos(List<ExecutorReqDto> executorReqDtoList){
        return executorReqDtoList.stream().map(executorReqDto->{
            int LANG_ID = 0;
            if(Objects.equals(executorReqDto.language(), "JAVA")) LANG_ID = ApplicationConstant.LANGUAGE_JAVA_ID;
            else if(Objects.equals(executorReqDto.language(), "C")) LANG_ID = ApplicationConstant.LANGUAGE_C_ID;
            else if(Objects.equals(executorReqDto.language(), "CPP")) LANG_ID = ApplicationConstant.LANGUAGE_CPP_ID;
            else if(Objects.equals(executorReqDto.language(), "PYTHON")) LANG_ID = ApplicationConstant.LANGUAGE_PYTHON_ID;
            else if(Objects.equals(executorReqDto.language(), "JAVASCRIPT")) LANG_ID=ApplicationConstant.LANGUAGE_JAVASCRIPT_ID;
            else if(Objects.equals(executorReqDto.language(), "ASSEMBLY"))LANG_ID = ApplicationConstant.LANGUAGE_ASSEMBLY_ID;
            if(LANG_ID==0) try {
                throw new IllegalAccessException("UnSupported Language"+executorReqDto.language());
            } catch (IllegalAccessException e) {
                throw new RuntimeException(e);
            }
            return new JudgeReqDto(
                    Base64.getEncoder().encodeToString(executorReqDto.source_code().getBytes()),
                    LANG_ID,
                    Base64.getEncoder().encodeToString(executorReqDto.testCase().getInput().getBytes()),
                    Base64.getEncoder().encodeToString(executorReqDto.testCase().getExpectedOutput().getBytes()),
                    executorReqDto.testCase().getProblem().getTimeLimit(),
                    executorReqDto.testCase().getProblem().getMemoryLimit());
        }).toList();
    }
    public List<JudgeSubmissionsResDto> mapToJudgeSubmissionResDto(List<JudgeTokenResDto> judgeTokenResDtoList) {
        return judgeTokenResDtoList.stream().map(res -> {
            return new JudgeSubmissionsResDto(res.token(),
                    Arrays.toString(Base64.getDecoder().decode(res.stdout())),
                    Arrays.toString(Base64.getDecoder().decode(res.stdout())),
                    res.expected_output(),
                    res.status(),
                    res.time(),
                    res.memory());
        }).toList();
    }
}
