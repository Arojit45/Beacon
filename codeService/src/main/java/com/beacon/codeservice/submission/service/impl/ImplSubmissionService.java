package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.decision.DecisionMaker;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.dto.SubmissionResDto;
import com.beacon.codeservice.submission.dto.SubmissionResultMetaDTo;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.mapper.ExecutionMapper;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import com.beacon.codeservice.submission.service.ISubmissionService;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.exception.TestCaseNotFoundException;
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

    @Transactional
    @Override
    public SubmissionResDto createSubmission(Long userid,SubmissionReqDto submissionReqDto) {
        //validation
        validationService.isValid(submissionReqDto.ProblemId(),submissionReqDto.language());
        //create submission
        Problem problem = problemRepo.findById(submissionReqDto.ProblemId()).orElseThrow(()->
                new ProblemNotFoundException("Problem Not Found"));
        Submission submission = submissionMapper.mapToSubmissionEntity(submissionReqDto, userid,problem);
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
        return null;
    }
}
