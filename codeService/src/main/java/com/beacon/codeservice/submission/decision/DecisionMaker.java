package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class DecisionMaker {

    AtomicInteger passed = new AtomicInteger();
    public DecisionResultDto verdict(List<SubmissionTestResult> FinalResult){

        DecisionResultDto dto = FinalResult.stream().map(res->{
            SubmissionTestResult_Status statusResponse = status(res);
            if(statusResponse.equals(SubmissionTestResult_Status.ACCEPTED)) passed.incrementAndGet();
            return new DecisionResultDto(statusResponse,res.getTestCase(), passed.intValue());
        }).filter(decisionResultDto -> decisionResultDto.status()!=SubmissionTestResult_Status.ACCEPTED).findFirst().orElse(null);
        return dto;
    }
    private SubmissionTestResult_Status status(SubmissionTestResult j){
        String ExecutionResult = String.valueOf(j.getStatus());
        SubmissionTestResult_Status Verdict = null;
        if(ExecutionResult.equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.COMPILATION_ERROR))) Verdict=SubmissionTestResult_Status.COMPILATION_ERROR;
        else if(ExecutionResult.equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED))) Verdict=SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED;
        else if(ExecutionResult.equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNTIME_ERROR))) Verdict=SubmissionTestResult_Status.RUNTIME_ERROR;
        else if(!j.getActualOutput().equalsIgnoreCase(j.getTestCase().getExpectedOutput())) Verdict = SubmissionTestResult_Status.WRONG_ANSWER;
        else if(ExecutionResult.equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.ACCEPTED))){
            if(j.getStatus()==SubmissionTestResult_Status.PENDING) Verdict=SubmissionTestResult_Status.EXECUTED;
            else Verdict = SubmissionTestResult_Status.ACCEPTED;
        }
        else if(ExecutionResult.equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNNING))) Verdict=SubmissionTestResult_Status.RUNNING;
        else Verdict=SubmissionTestResult_Status.PENDING;
        return Verdict;
    }
}
