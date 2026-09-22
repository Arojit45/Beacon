package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class DecisionMaker {

    private final RestClient restClient;
    public DecisionMaker(RestClient restClient) {
        this.restClient = restClient;
    }

    public DecisionResultDto verdict(List<SubmissionTestResult> FinalResult,Long timeLimit){
        System.out.println("Come To DesicionMaker");
        int passed = 0;
        for(SubmissionTestResult submissionTestResult:FinalResult){
            SubmissionTestResult_Status stat = status(submissionTestResult,timeLimit);
            if(stat==SubmissionTestResult_Status.ACCEPTED) passed++;
            else {
                return new DecisionResultDto(stat,submissionTestResult.getTestCase(),passed);
            }
        }
        return new DecisionResultDto(SubmissionTestResult_Status.ACCEPTED,null,passed);
    }
    /// This is in review some of the Status of the Judge0 is not Implemented so Take care of them later
    private SubmissionTestResult_Status status(SubmissionTestResult result, Long timeLimit){
        long updateExecutionTime = new BigDecimal(String.valueOf(result.getExecutionTime())).multiply(BigDecimal.valueOf(1000)).longValue();
        SubmissionTestResult_Status executionStatus =
                result.getStatus();
        if (executionStatus == SubmissionTestResult_Status.COMPILATION_ERROR)
            return SubmissionTestResult_Status.COMPILATION_ERROR;
        if (executionStatus == SubmissionTestResult_Status.RUNTIME_ERROR)
            return SubmissionTestResult_Status.RUNTIME_ERROR;
        if (executionStatus == SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED)
            return SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED;
        if (updateExecutionTime > timeLimit)
            return SubmissionTestResult_Status.TIME_LIMIT_EXCEEDED;
        if (!Objects.equals(
                result.getActualOutput(),
                result.getTestCase().getExpectedOutput())) {
            return SubmissionTestResult_Status.WRONG_ANSWER;
        }
        return SubmissionTestResult_Status.ACCEPTED;
    }
}
