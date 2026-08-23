package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class SubmissionMapper {
    private final ProblemRepo problemRepo;
    public Submission mapToSubmissionEntity(SubmissionReqDto submissionReqDto,Long userId,Problem problem){
        Submission submission = new Submission();
        submission.setUser(userId);
        submission.setLang(submissionReqDto.language());
        submission.setProblem(problem);
        submission.setStatus(SubmissionStatus.PENDING);
        submission.setMemoryUsed(problem.getMemoryLimit());
        submission.setExecutionTime(problem.getTimeLimit());
        submission.setSourceCode(submissionReqDto.sourceCode());
        submission.setSubmittedAt(LocalDateTime.now());
        return submission;
    }
    public SubmissionTestResult mapToSubmissionTestResultEntity(JudgeSubmissionsResDto judgeSubmissionsResDto,Submission submission){
        SubmissionTestResult submissionTestResult = new SubmissionTestResult();
        submissionTestResult.setSubmission(submission);
        submissionTestResult.setTestCase(judgeSubmissionsResDto.getTestcase());
        submissionTestResult.setStatus(String.valueOf(judgeSubmissionsResDto.getStatus()));
        submissionTestResult.setMemoryUsed((long) judgeSubmissionsResDto.getExecution_memory());
        submissionTestResult.setExecutionTime(Long.valueOf(judgeSubmissionsResDto.getExecution_time()));
        submissionTestResult.setActualOutput(judgeSubmissionsResDto.getExpected_output());
        return submissionTestResult;
    }
}
