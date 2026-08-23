package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class DecisionMaker {

    AtomicInteger passed = new AtomicInteger();
    public DecisionResultDto verdict(List<JudgeSubmissionsResDto> FinalResult){
        DecisionResultDto dto = FinalResult.stream().map(res->{
            SubmissionTestResult_Status statusResponse = status(res);
            if(statusResponse.equals(SubmissionTestResult_Status.ACCEPTED)) passed.incrementAndGet();
            return new DecisionResultDto(statusResponse,res.getTestcase(), passed.intValue());
        }).filter(decisionResultDto -> decisionResultDto.status()!=SubmissionTestResult_Status.ACCEPTED).findFirst().orElse(null);
        return dto;
    }
    private SubmissionTestResult_Status status(JudgeSubmissionsResDto j){
        String ExecutionResult = j.getStatus().description();
        SubmissionTestResult_Status Verdict;
        if(!j.getExpected_output().equalsIgnoreCase(j.getStdout())) Verdict = SubmissionTestResult_Status.WRONG_ANSWER;
        else if(j.getStatus().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.COMPILATION_ERROR))) Verdict=SubmissionTestResult_Status.COMPILATION_ERROR;
        else if(j.getStatus().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED))) Verdict=SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED;
        else if(j.getStatus().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNTIME_ERROR))) Verdict=SubmissionTestResult_Status.RUNTIME_ERROR;
        else if(j.getStatus().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.ACCEPTED))) Verdict=SubmissionTestResult_Status.ACCEPTED;
        else if(j.getStatus().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNNING))) Verdict=SubmissionTestResult_Status.RUNNING;
        else Verdict=SubmissionTestResult_Status.PENDING;
        return Verdict;
    }
}
