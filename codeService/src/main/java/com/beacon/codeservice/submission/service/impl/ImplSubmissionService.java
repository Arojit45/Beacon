package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.dto.SubmissionResDto;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.service.ISubmissionService;
import com.beacon.codeservice.testCase.entity.TestCase;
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

    @Transactional
    @Override
    public SubmissionResDto createSubmission(Long userid,SubmissionReqDto submissionReqDto) {
        //validation
        validationService.isValid(submissionReqDto.ProblemId(),submissionReqDto.language());
        //create submission
        Problem problem = problemRepo.findById(submissionReqDto.ProblemId()).orElseThrow(()-> new ProblemNotFoundException("Problem Not Found"));
        Submission submission = submissionMapper.mapToSubmissionEntity(submissionReqDto, userid,problem);
        submissionRepo.save(submission);
        // judeg0
        List<TestCase> testCases = testCaseRepo.findAllByProblemId(problem.getId());


    }

    @Override
    public SubmissionResDto getSubmission(Long submissionId) {
        return null;
    }
}
