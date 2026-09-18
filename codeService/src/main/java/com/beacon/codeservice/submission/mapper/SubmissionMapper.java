package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.dto.JudgeTokenResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.entity.TestCase;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class SubmissionMapper {
    private final ProblemRepo problemRepo;
    public Submission mapToSubmissionEntity(String sourceCode,String language,String user_email,Problem problem){
        Submission submission = new Submission();
        submission.setUser(user_email);
        submission.setLang(language);
        submission.setProblem(problem);
        submission.setStatus(SubmissionStatus.PENDING);
        submission.setMemoryUsed(problem.getMemoryLimit());
        submission.setExecutionTime(problem.getTimeLimit());
        submission.setSourceCode(sourceCode);
        submission.setSubmittedAt(LocalDateTime.now());
        return submission;
    }
    public SubmissionTestResult mapToSubmissionTestResultEntity(JudgeSubmissionsResDto judgeSubmissionsResDto,Submission submission){
        SubmissionTestResult submissionTestResult = new SubmissionTestResult();
        submissionTestResult.setSubmission(submission);
        submissionTestResult.setTestCase(judgeSubmissionsResDto.getTestcase());
        submissionTestResult.setStatus(setStaus(String.valueOf(submission.getStatus()))); ///because submission also have PENDING status
        if(judgeSubmissionsResDto.getExecution_memory()!=null){
            submissionTestResult.setMemoryUsed((long) judgeSubmissionsResDto.getExecution_memory());
        }
        if(judgeSubmissionsResDto.getExecution_time()!=null){
            submissionTestResult.setExecutionTime(Long.valueOf(judgeSubmissionsResDto.getExecution_time()));
        }
        submissionTestResult.setActualOutput(judgeSubmissionsResDto.getExpected_output());
        return submissionTestResult;
    }
    public SubmissionExecuteResDto mapToSubmissionResDto(Submission submission, SubmissionResultMetaDTo submissionResultMetaDTo){
        return new SubmissionExecuteResDto(
                submission.getId(),
                submission.getStatus(),
                submission.getSourceCode(),
                submission.getLang(),
                submissionResultMetaDTo,
                submission.getSubmittedAt()
                );
    }
    public SubmissionResultMetaDTo mapToSubmissionResultMetaDto(List<SubmissionTestResult> submissionTestResults,DecisionResultDto dto){
        Long executionTime = submissionTestResults.stream().map(SubmissionTestResult::getExecutionTime).max(Long::compare).orElseThrow();
        Long memoryUsed = submissionTestResults.stream().map(SubmissionTestResult::getMemoryUsed).max(Long::compareTo).orElseThrow();
        List<TestCase> testCase = submissionTestResults.stream().map(SubmissionTestResult::getTestCase).filter(ResDtos->ResDtos.getVisibility()== TestCaseVisibility.EXAMPLE).toList();
        TestCase errorTestcase = dto.testCase();
        Integer totalTestcase = submissionTestResults.size();
        Integer testCasePass = dto.TestcasePass();
        return new SubmissionResultMetaDTo(
                executionTime,
                memoryUsed,
                testCase,
                errorTestcase,
                totalTestcase,
                testCasePass);
    }

    public SubmissionResDto mapToSubmission(Submission submission){
        return new SubmissionResDto(submission.getId()
                ,submission.getUser()
                ,submission.getProblem()
                ,submission.getLang()
                ,submission.getSourceCode()
                ,submission.getStatus()
                ,submission.getExecutionTime()
                ,submission.getMemoryUsed()
                ,submission.getSubmittedAt()
        );
    }

    public SubmissionUserProfileView mapToSubmissionUserProfileView(String title,LocalDateTime submissionAt){
        Long submissionDaysPass = Duration.between(submissionAt,LocalDateTime.now()).toDays();
        return new SubmissionUserProfileView(title,submissionDaysPass);
    }

    public SubmissionTestResult_Status setStaus(String description) {
        if (description.equals("PENDING")) return SubmissionTestResult_Status.PENDING;
        else if (description.equals("WRONG_ANSWER"))
            return SubmissionTestResult_Status.WRONG_ANSWER;
        else if (description.equals("COMPILATION_ERROR"))
            return SubmissionTestResult_Status.COMPILATION_ERROR;
        else if (description.equals("RUNTIME_ERROR"))
            return SubmissionTestResult_Status.RUNTIME_ERROR;
        else if (description.equals("TIME_LIMIT_EXCEEDED"))
            return SubmissionTestResult_Status.TIME_LIMIT_EXCEEDED;
        else if (description.equals("MEMORY_LIMIT_EXCEEDED"))
            return SubmissionTestResult_Status.MEMORY_LIMIT_EXCEEDED;
        else if (description.equals("ACCEPTED"))
            return SubmissionTestResult_Status.ACCEPTED;
        else if (description.equals("EXECUTED"))
            return SubmissionTestResult_Status.EXECUTED;
        else return SubmissionTestResult_Status.RUNNING;
    }
}
