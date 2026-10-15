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

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Objects;

@Component
@RequiredArgsConstructor
public class SubmissionMapper {
    private final ProblemRepo problemRepo;
    public Submission mapToSubmissionEntity(String sourceCode,String language,String user_email,Problem problem){
        int pendingCount = problemRepo.countProblemsHaveTestcases(problem.getId());
        System.out.println(pendingCount+"count........");
        Submission submission = new Submission();
        submission.setUser(user_email);
        submission.setLang(language);
        submission.setProblem(problem);
        submission.setStatus(SubmissionStatus.PENDING);
        submission.setMemoryUsed(problem.getMemoryLimit());
        submission.setExecutionTime(problem.getTimeLimit());
        submission.setSourceCode(sourceCode);
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setPending_count(pendingCount); ///default value is No of TestCases because it is updated by submissionTestResult
        return submission;
    }
    public SubmissionTestResult mapToSubmissionTestResultEntity(JudgeSubmissionsResDto judgeSubmissionsResDto,Submission submission){
        SubmissionTestResult submissionTestResult = new SubmissionTestResult();
        //these section is Not null
        submissionTestResult.setSubmission(submission);
        submissionTestResult.setToken(judgeSubmissionsResDto.getToken());
        submissionTestResult.setTestCase(judgeSubmissionsResDto.getTestcase());
        if(judgeSubmissionsResDto.getStatus()!=null) {
            submissionTestResult.setStatus(setStaus(judgeSubmissionsResDto.getStatus().description()));
        } ///Status come from the Function SetStatus
        else submissionTestResult.setStatus(SubmissionTestResult_Status.PENDING);

        if(judgeSubmissionsResDto.getExecution_memory()!=null){
            submissionTestResult.setMemoryUsed((long) judgeSubmissionsResDto.getExecution_memory());
        }
        if(judgeSubmissionsResDto.getExecution_time()!=null){
            submissionTestResult.setExecutionTime(BigDecimal.valueOf(judgeSubmissionsResDto.getExecution_time()));
        }
        if(judgeSubmissionsResDto.getStdout()!=null) submissionTestResult.setActualOutput(Arrays.toString(Base64.getDecoder().decode(judgeSubmissionsResDto.getStdout())));
        else submissionTestResult.setActualOutput(null);
        return submissionTestResult;
    }
    public SubmissionExecuteResDto mapToSubmissionResDto(Submission submission,SubmissionStatus status,SubmissionResultMetaDTo submissionResultMetaDTo){
        return new SubmissionExecuteResDto(
                submission.getId(),
                status,
                submission.getSourceCode(),
                submission.getLang(),
                submissionResultMetaDTo,
                submission.getSubmittedAt()
                );
    }
    public SubmissionResultMetaDTo mapToSubmissionResultMetaDto(List<SubmissionTestResult> submissionTestResults,DecisionResultDto dto){
        System.out.println("FROM SUBMISSION MAPPER ....");
        BigDecimal executionTime = submissionTestResults.stream().map(SubmissionTestResult::getExecutionTime).filter(Objects::nonNull).max(BigDecimal::compareTo).orElse(null);
        System.out.println(executionTime);
        Long memoryUsed = submissionTestResults.stream().map(SubmissionTestResult::getMemoryUsed).filter(Objects::nonNull).max(Long::compareTo).orElse(null);
        System.out.println(memoryUsed);
        List<TestCase> testCase = submissionTestResults.stream().map(SubmissionTestResult::getTestCase).filter(Objects::nonNull).filter(ResDtos->ResDtos.getVisibility()== TestCaseVisibility.EXAMPLE).toList();
        System.out.println(testCase);
        TestCase errorTestcase = null;
        if(dto.testCase()!=null) errorTestcase = dto.testCase();
        Integer totalTestcase = submissionTestResults.size();
        Integer testCasePass = dto.TestcasePass();
        return new SubmissionResultMetaDTo(
                executionTime,
                memoryUsed,
                testCase,
                dto.actualResult(),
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
    public SubmissionCodeSpaceViewDto mapToSubmissionCodeSpaceView(Submission submission){
        return new SubmissionCodeSpaceViewDto(submission.getId()
                ,submission.getSourceCode()
                ,submission.getStatus()
                ,submission.getExecutionTime()
                ,submission.getMemoryUsed()
                ,submission.getSubmittedAt());
    }
    public GetSubmissionByProblemView mapToGetSubmissionView(Submission submission){
        return new GetSubmissionByProblemView(
                submission.getId(),
                submission.getStatus(),
                submission.getLang(),
                submission.getExecutionTime(),
                submission.getMemoryUsed(),
                submission.getSubmittedAt()
        );
    }

    public SubmissionUserProfileView mapToSubmissionUserProfileView(String title,LocalDateTime submissionAt){
        Long submissionDaysPass = Duration.between(submissionAt,LocalDateTime.now()).toDays();
        return new SubmissionUserProfileView(title,submissionDaysPass);
    }

    public SubmissionTestResult_Status setStaus(String description) {
        System.out.println(description);
        return switch (description) {
            case "In Queue" -> SubmissionTestResult_Status.PENDING;
            case "Accepted" -> SubmissionTestResult_Status.ACCEPTED;
            case "Wrong Answer" -> SubmissionTestResult_Status.WRONG_ANSWER;
            case "Compilation Error" -> SubmissionTestResult_Status.COMPILATION_ERROR;
            case "Runtime Error (SIGSEGV)","Runtime Error (SIGXFSZ)","Runtime Error (SIGFPE)","Runtime Error (SIGABRT)","Runtime Error (NZEC)","Runtime Error (Other)" -> SubmissionTestResult_Status.RUNTIME_ERROR;
            case "Time Limit Exceeded" -> SubmissionTestResult_Status.TIME_LIMIT_EXCEEDED;
            case "Internal Error" -> SubmissionTestResult_Status.INTERNAL_ERROR;
            case "Exec Format Error" ->SubmissionTestResult_Status.EXEC_FORMAT_ERROR;
            default -> SubmissionTestResult_Status.RUNNING;
        };
    }
}
