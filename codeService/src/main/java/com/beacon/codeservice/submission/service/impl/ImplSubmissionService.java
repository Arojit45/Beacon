package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.decision.DecisionMaker;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.mapper.ExecutionMapper;
import com.beacon.codeservice.submission.mapper.RunTestMapper;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import com.beacon.codeservice.submission.service.ISubmissionService;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.exception.TestCaseNotFoundException;
import com.beacon.codeservice.testCase.mapper.TestCaseMapper;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class ImplSubmissionService implements ISubmissionService {
    private final ValidationService validationService;
    private final SubmissionRepo submissionRepo;
    private final SubmissionMapper submissionMapper;
    private final TestCaseRepo testCaseRepo;
    private final ProblemRepo problemRepo;
    private final IExecutorService iExecutorService;
    private final ExecutionMapper executionMapper;
    private final DecisionMaker decisionMaker;
    private final SubmissionTestResultRepo submissionTestResultRepo;
    private final RunTestMapper runTestMapper;
    private final TestCaseMapper testCaseMapper;
    private final CurrentUserProvider currentUserProvider;

    @Transactional
    @Override
    public Long createSubmission(String user_email, SubmissionReqDto submissionReqDto) {
        //validation
        validationService.isValid(submissionReqDto.ProblemId(),submissionReqDto.language());
        //create submission
        Problem problem = problemRepo.findById(submissionReqDto.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        //check TestCases
        List<TestCase> testCases = testCaseRepo.findAllByProblemId(problem.getId());
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("TestCase Not Found For these Problem");
        Submission submission = submissionMapper.mapToSubmissionEntity(submissionReqDto.sourceCode(),submissionReqDto.language(), user_email,problem);
        Submission savedSubmission =  submissionRepo.save(submission);
        //DTO from Execution service
        List<ExecutorReqDto> Executionlist = executionMapper.mapToExecutionReq(submission,testCases);

        //Send the req
//        List<JudgeSubmissionsResDto> executionResult = iExecutorService.executeCode(Executionlist);
        //Create SubmissionTestResult
        //save SubmissionTestResultRepo
//       List<SubmissionTestResult> submissionTestResults =  executionResult.stream().map(result ->
//                       submissionMapper.mapToSubmissionTestResultEntity(result,savedSubmission)).toList();
//      List<SubmissionTestResult> submissionTestResults1 = submissionTestResultRepo.saveAll(submissionTestResults);
        List<SubmissionTestResult> submissionTestResults = iExecutorService.executeCode(Executionlist,savedSubmission);
        return savedSubmission.getId();
    }

    @Override
    public SubmissionResDto getSubmission(Long submissionId) {
        Submission submission = submissionRepo.findById(submissionId)
                .orElseThrow(()->new ResourceNotFoundException("submission Not found of This submissionId"));
        return submissionMapper.mapToSubmission(submission);
    }

    @Override
    public List<SubmissionUserProfileView> getAllSubmission(String user_email) {
        List<Submission> submissions = submissionRepo.findSubmissionByUser(user_email);
        return submissions.stream().map(res->submissionMapper
                .mapToSubmissionUserProfileView(res.getProblem().getTitle(),res.getSubmittedAt())).toList();
    }

    @Override
    public List<SubmissionResDto> getAllSubmissionOfProblem(Long problemId) {
        List<Submission> submission = submissionRepo.findSubmissionByProblem_Id(problemId);
        if(submission.isEmpty()) throw new ResourceNotFoundException("Submission Not found");
        return submission.stream().map(submissionMapper::mapToSubmission).toList();
    }

    @Override
    public RunResultResDto runSubmission(String user_email, RunReqDto runReqDto) {
        //validation
        validationService.isValid(runReqDto.ProblemId(),runReqDto.language());
        Problem problem = problemRepo.findById(runReqDto.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        Submission submission = submissionMapper.mapToSubmissionEntity(runReqDto.sourceCode(),
                runReqDto.language(), user_email,problem);
        List<TestCase> testCaseList = new ArrayList<>();
        if(runReqDto.testCases().isEmpty()) throw new TestCaseNotFoundException("TestCase Not Found For these Problem");
        //converting runReqTestcaseDto into testCaseEntity
        Long problemId = runReqDto.ProblemId();
        runReqDto.testCases().forEach(res->testCaseList.add(testCaseMapper.mapTestcaseDtoToTestCaseEntity(res.stdin(),res.expectedOutput(),problem)));
        //DTO from Execution service
        List<ExecutorReqDto> Executionlist = executionMapper.mapToExecutionReq(submission,testCaseList);
        //Send the req
//        List<JudgeSubmissionsResDto> executionResult = iExecutorService.executeCode(Executionlist);
//        //DecisionMaker
//        DecisionResultDto finalStatus = decisionMaker.verdict(executionResult);
//        if(finalStatus.status().toString().equals(SubmissionStatus
//                .ACCEPTED.toString())) submission.setStatus(SubmissionStatus.ACCEPTED);
//        else if(finalStatus.status().toString().equals(SubmissionStatus
//                .REJECTED.toString())) submission.setStatus(SubmissionStatus.REJECTED);
//        return runTestMapper.runResultResDto(submission,executionResult,finalStatus);
        return null;
    }

    @Override
    public SubmissionResDto getSubmissionResult(Long submissionId){
        //check these submission is Present or not
        Submission submission = submissionRepo.findSubmissionByIdAndUser(submissionId,
                currentUserProvider.getCurrentUser().email()).orElseThrow(()->new ResourceNotFoundException("Submission Not Found"));
        //check all the submissionTestResult process Done or not

        return null;

    }
}
