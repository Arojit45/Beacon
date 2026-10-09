package com.beacon.codeservice.judge0.mapper;

import com.beacon.codeservice.judge0.constant.ApplicationConstant;
import com.beacon.codeservice.judge0.dto.*;
import com.beacon.codeservice.judge0.service.utils.PairUserAndReference;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.testCase.entity.TestCase;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Component
public class RunJudgeOMapper {
    @Value("${judge0.api.callbackUrl}")
    private String callbackUrl;
    public List<RunJudgeReqDto> mapToRunJudgeReqdtos(List<ExecutorReqDto> executorReqDtoList, List<SubmissionTestResult> submit){
        return executorReqDtoList.stream().map(executorReqDto->{
            int LANG_ID = getLangId(executorReqDto.language());
            RunJudgeReqDto judgeReqDto = new RunJudgeReqDto();
            judgeReqDto.setSource_code(Base64.getEncoder().encodeToString(executorReqDto.source_code().getBytes()));
            judgeReqDto.setLanguage_id(LANG_ID);
            judgeReqDto.setStdin(Base64.getEncoder().encodeToString(executorReqDto.testCase().getInput().getBytes()));
            judgeReqDto.setCpu_time_limit(executorReqDto.testCase().getProblem().getTimeLimit());
            judgeReqDto.setMemory_limit(executorReqDto.testCase().getProblem().getMemoryLimit());
            return judgeReqDto;
        }).toList();
    }

    public int getLangId(String language) {
        int LANG_ID = 0;
        if(language.equals("JAVA")) LANG_ID = ApplicationConstant.LANGUAGE_JAVA_ID;
        else if(language.equals("C")) LANG_ID = ApplicationConstant.LANGUAGE_C_ID;
        else if(language.equals("CPP")) LANG_ID = ApplicationConstant.LANGUAGE_CPP_ID;
        else if(language.equals("PYTHON")) LANG_ID = ApplicationConstant.LANGUAGE_PYTHON_ID;
        else if(language.equals("JAVASCRIPT")) LANG_ID=ApplicationConstant.LANGUAGE_JAVASCRIPT_ID;
        else if(language.equals("ASSEMBLY"))LANG_ID = ApplicationConstant.LANGUAGE_ASSEMBLY_ID;
        if(LANG_ID==0) try {
            throw new IllegalAccessException("UnSupported Language"+ language);
        } catch (IllegalAccessException e) {
            throw new RuntimeException(e);
        }
        return LANG_ID;
    }
}
