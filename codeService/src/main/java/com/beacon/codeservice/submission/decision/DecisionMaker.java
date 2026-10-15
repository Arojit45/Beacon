package com.beacon.codeservice.submission.decision;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.testCase.entity.TestCase;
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

    public DecisionResultDto verdict(List<SubmissionTestResult> FinalResult,BigDecimal timeLimit){
        if (FinalResult == null) {
            throw new IllegalArgumentException("Test results cannot be null");
        }
        int passed = 0;
        String actualResult = null;
        for(SubmissionTestResult submissionTestResult:FinalResult){
            if (submissionTestResult == null) {
                throw new IllegalArgumentException(
                        "Test result cannot contain null elements");
            }
            SubmissionStatus stat = status(submissionTestResult,timeLimit);
            if(stat==SubmissionStatus.ACCEPTED) passed++;
            else {
                actualResult = submissionTestResult.getActualOutput();
                return new DecisionResultDto(stat,submissionTestResult.getTestCase(),actualResult,passed);
            }
        }
        return new DecisionResultDto(SubmissionStatus.ACCEPTED,null, null,passed);
    }
    /// This is in review some of the Status of the Judge0 is not Implemented so Take care of them later
    private SubmissionStatus status(SubmissionTestResult result, BigDecimal timeLimit){
        BigDecimal updateExecutionTime = null;
        if(result.getExecutionTime()!=null) updateExecutionTime = new BigDecimal(String.valueOf(result.getExecutionTime()));
        String actual = result.getActualOutput();
        TestCase testCase = result.getTestCase();
        if (result.getTestCase() == null) {
            return SubmissionStatus.INTERNAL_ERROR;
        }
        String testActual = testCase.getExpectedOutput();
        boolean check = Objects.equals(actual==null?null:actual.trim(),testActual==null?null:testActual.trim());
        SubmissionTestResult_Status executionStatus = result.getStatus();

        if (executionStatus == SubmissionTestResult_Status.COMPILATION_ERROR) return SubmissionStatus.COMPILATION_ERROR;
        if (executionStatus == SubmissionTestResult_Status.RUNTIME_ERROR) return SubmissionStatus.RUNTIME_ERROR;
        if (executionStatus == SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED) return SubmissionStatus.MEMORY_LIMIT_EXCEEDED;
        if (executionStatus == SubmissionTestResult_Status.PENDING) return SubmissionStatus.PENDING;
        if (result.getExecutionTime() == null) return SubmissionStatus.INTERNAL_ERROR;
        if (timeLimit == null) return SubmissionStatus.INTERNAL_ERROR;
        if (updateExecutionTime.compareTo(timeLimit)>0) return SubmissionStatus.TIME_LIMIT_EXCEEDED;
        if (!check) return SubmissionStatus.WRONG_ANSWER;
        if(executionStatus==SubmissionTestResult_Status.ACCEPTED) return SubmissionStatus.ACCEPTED;
        return SubmissionStatus.INTERNAL_ERROR;
    }
}
