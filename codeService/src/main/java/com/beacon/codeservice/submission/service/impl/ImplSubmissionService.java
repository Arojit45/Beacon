package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.decision.DecisionMaker;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.entity.Submission;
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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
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

    @Transactional
    @Override
    public SubmissionExecuteResDto createSubmission(Long userid, SubmissionReqDto submissionReqDto) {
        //validation
        validationService.isValid(submissionReqDto.ProblemId(),submissionReqDto.language());
        //create submission
        Problem problem = problemRepo.findById(submissionReqDto.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        Submission submission = submissionMapper.mapToSubmissionEntity(submissionReqDto.sourceCode(),submissionReqDto.language(), userid,problem);
        Submission savedSubmission =  submissionRepo.save(submission);
        // Execution req Prepare
        List<TestCase> testCases = testCaseRepo.findAllByProblemId(problem.getId());
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("TestCase Not Found For these Problem");
        //DTO from Execution service
        List<ExecutorReqDto> Executionlist = executionMapper.mapToExecutionReq(submission,testCases);
        //Send the req
        List<JudgeSubmissionsResDto> executionResult = iExecutorService.executeCode(Executionlist);
        //Create SubmissionTestResult
        //save SubmissionTestResultRepo
        executionResult.forEach(judgeSubmissionsResDto -> {
            submissionTestResultRepo.save(submissionMapper
                    .mapToSubmissionTestResultEntity(judgeSubmissionsResDto,savedSubmission));
        });
        //Take Final Verdict From DecisionMaker
        DecisionResultDto finalStatus = decisionMaker.verdict(executionResult);
        //update submission status
        if(finalStatus.status().toString().equals(SubmissionStatus
                .ACCEPTED.toString())) savedSubmission.setStatus(SubmissionStatus.ACCEPTED);
        else if(finalStatus.status().toString().equals(SubmissionStatus
                .REJECTED.toString())) savedSubmission.setStatus(SubmissionStatus.REJECTED);

        //Return the Submission Response
        SubmissionResultMetaDTo submissionResultMetaDTo = submissionMapper.
                mapToSubmissionResultMetaDto(executionResult,finalStatus);
        return submissionMapper.mapToSubmissionResDto(savedSubmission,submissionResultMetaDTo);
    }

    @Override
    public SubmissionResDto getSubmission(Long submissionId) {
        Submission submission = submissionRepo.findById(submissionId)
                .orElseThrow(()->new ResourceNotFoundException("submission Not found of This submissionId"));
        return submissionMapper.mapToSubmission(submission);
    }

    @Override
    public List<SubmissionUserProfileView> getAllSubmission(Long userId) {
        List<Submission> submissions = submissionRepo.findSubmissionByUser(userId);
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
    public RunResultResDto runSubmission(Long userId, RunReqDto runReqDto) {
        //validation
        validationService.isValid(runReqDto.ProblemId(),runReqDto.language());
        Problem problem = problemRepo.findById(runReqDto.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        Submission submission = submissionMapper.mapToSubmissionEntity(runReqDto.sourceCode(),
                runReqDto.language(), userId,problem);
        List<TestCase> testCases = testCaseRepo.findAllTestCaseByTestVisibility(problem.getId(),
                String.valueOf(TestCaseVisibility.EXAMPLE));
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("TestCase Not Found For these Problem");
        if(runReqDto.testCases()!=null){
            //if User Give Custom Testcase Then Add in the testcase list;
            Long problemId = runReqDto.ProblemId();
             runReqDto.testCases().forEach(res->testCases.add(testCaseMapper.mapTestcaseDtoToTestCaseEntity(res,problem)));
        }
        //DTO from Execution service
        List<ExecutorReqDto> Executionlist = executionMapper.mapToExecutionReq(submission,testCases);
        //Send the req
        List<JudgeSubmissionsResDto> executionResult = iExecutorService.executeCode(Executionlist);
        //DecisionMaker
        DecisionResultDto finalStatus = decisionMaker.verdict(executionResult);
        if(finalStatus.status().toString().equals(SubmissionStatus
                .ACCEPTED.toString())) submission.setStatus(SubmissionStatus.ACCEPTED);
        else if(finalStatus.status().toString().equals(SubmissionStatus
                .REJECTED.toString())) submission.setStatus(SubmissionStatus.REJECTED);
        return runTestMapper.runResultResDto(submission,executionResult,finalStatus);

    }
}
