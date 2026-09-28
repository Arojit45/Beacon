package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.RunJudgeTokenResDto;
import com.beacon.codeservice.judge0.dto.RunRequestMeta;
import com.beacon.codeservice.judge0.service.utils.PairUserAndReference;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.RunFinalResponseDto;
import com.beacon.codeservice.submission.dto.RunFinalResponseTestcasesDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@RequiredArgsConstructor
public class RunDecisionMaker {
    public RunFinalResponseDto finalDecision(Map<Integer, PairUserAndReference> map, List<String> stdInput,String sourceCode){
        List<RunFinalResponseTestcasesDto> list = new ArrayList<>();
        if(map.size()!=stdInput.size()) throw new RuntimeException("Testcases count is Not Matching With map");
        for(int i =0;i< stdInput.size();i++){
            PairUserAndReference pair = map.get(i);
            String stdin = stdInput.get(i);
            if(pair==null||
                    pair.getUser_result()==null||
                    pair.getReference_result()==null) throw new RuntimeException(
                    "PairUserAndReference Never be Null From RunDecisionMaker");
            list.add(new RunFinalResponseTestcasesDto(stdin,
                    pair.getUser_result().stdout(),
                    pair.getReference_result().stdout(),
                    runStatus(pair.getUser_result(),pair.getReference_result()),
                    pair.getUser_result().time())
            );
        }
        return new RunFinalResponseDto(sourceCode,list);
    }
    private SubmissionTestResult_Status runStatus(RunJudgeTokenResDto user,RunJudgeTokenResDto reference){
        if (!isAcceptedExecution(reference)) return SubmissionTestResult_Status.INTERNAL_ERROR;

        if (!isAcceptedExecution(user)) return mapJudgeStatus(user);
        String userOut = normalizingString(user.stdout());
        String refOut = normalizingString(reference.stdout());
        if(!Objects.equals(userOut,refOut)) return SubmissionTestResult_Status.WRONG_ANSWER;
        return SubmissionTestResult_Status.ACCEPTED;
    }
    private String normalizingString(String result){
        //sometime judge0 response send some additional char with stdout
        return result.replace("\r\n","\n").replace("\r", "\n").trim();
    }
    private boolean isAcceptedExecution(RunJudgeTokenResDto result) {
        if (result == null || result.status() == null) return false;
        // Judge0 status 3 = Accepted
        return result.status().id() == 3;
    }
    private SubmissionTestResult_Status mapJudgeStatus(RunJudgeTokenResDto result) {

        if (result == null || result.status() == null) {
            return SubmissionTestResult_Status.INTERNAL_ERROR;
        }

        return switch (result.status().id()) {
            case 4 -> SubmissionTestResult_Status.WRONG_ANSWER;
            case 5 -> SubmissionTestResult_Status.TIME_LIMIT_EXCEEDED;
            case 6 -> SubmissionTestResult_Status.COMPILATION_ERROR;
            case 7, 8, 9, 10, 11, 12 ->
                    SubmissionTestResult_Status.RUNTIME_ERROR;
            case 13, 14 ->
                    SubmissionTestResult_Status.INTERNAL_ERROR;
            default ->
                    SubmissionTestResult_Status.INTERNAL_ERROR;
        };
    }
}
