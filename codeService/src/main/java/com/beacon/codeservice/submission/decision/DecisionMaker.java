package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DecisionMaker {

    public SubmissionTestResult_Status verdict(List<JudgeSubmissionsResDto> FinalResult){
        return FinalResult.stream().map(this::status).filter(res->
                res!=SubmissionTestResult_Status.ACCEPTED).findFirst().orElse(SubmissionTestResult_Status.ACCEPTED);
    }
    private SubmissionTestResult_Status status(JudgeSubmissionsResDto j){
        String ExecutionResult = j.status().description();
        SubmissionTestResult_Status Verdict;
        if(!j.expected_output().equalsIgnoreCase(j.stdout())) Verdict = SubmissionTestResult_Status.WRONG_ANSWER;
        else if(j.status().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.COMPILATION_ERROR))) Verdict=SubmissionTestResult_Status.COMPILATION_ERROR;
        else if(j.status().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED))) Verdict=SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED;
        else if(j.status().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNTIME_ERROR))) Verdict=SubmissionTestResult_Status.RUNTIME_ERROR;
        else if(j.status().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.ACCEPTED))) Verdict=SubmissionTestResult_Status.ACCEPTED;
        else if(j.status().description().equalsIgnoreCase(String.valueOf(SubmissionTestResult_Status.RUNNING))) Verdict=SubmissionTestResult_Status.RUNNING;
        else Verdict=SubmissionTestResult_Status.PENDING;
        return Verdict;
    }
}
