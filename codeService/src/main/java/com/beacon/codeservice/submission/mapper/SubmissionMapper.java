package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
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
    public SubmissionResultMetaDTo mapToSubmissionResultMetaDto(List<JudgeSubmissionsResDto> judgeSubmissionsResDtos,DecisionResultDto dto){
        Integer executionTime = judgeSubmissionsResDtos.stream().map(JudgeSubmissionsResDto::getExecution_time).max(Integer::compare).orElseThrow();
        Integer memoryUsed = judgeSubmissionsResDtos.stream().map(JudgeSubmissionsResDto::getExecution_memory).max(Integer::compareTo).orElseThrow();
        List<TestCase> testCase = judgeSubmissionsResDtos.stream().map(JudgeSubmissionsResDto::getTestcase).filter(ResDtos->ResDtos.getVisibility()== TestCaseVisibility.EXAMPLE).toList();
        TestCase errorTestcase = dto.testCase();
        Integer totalTestcase = judgeSubmissionsResDtos.size();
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
}
