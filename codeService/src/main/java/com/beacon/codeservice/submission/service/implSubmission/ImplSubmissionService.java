package com.beacon.codeservice.submission.service.implSubmission;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.security.CurrentUserProvider;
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
import com.beacon.codeservice.submission.service.implSubmission.submissionServices.SubmissionEntityDBService;
import com.beacon.codeservice.submission.util.CodeFormatting;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.exception.TestCaseNotFoundException;
import com.beacon.codeservice.testCase.mapper.TestCaseMapper;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImplSubmissionService implements ISubmissionService {
    private final ValidationService validationService;
    private final SubmissionRepo submissionRepo;
    private final SubmissionMapper submissionMapper;
    private final TestCaseRepo testCaseRepo;
    private final ProblemRepo problemRepo;
    private final IExecutorService iExecutorService;
    private final ExecutionMapper executionMapper;
    private final CurrentUserProvider currentUserProvider;
    private final SubmissionEntityDBService submissionEntityDBService;
    private final CodeFormatting codeFormatting;

    @Override
    public Long createSubmission(String user_email, SubmissionReqDto submissionReqDtoUser) {
        //validation
        validationService.isValid(submissionReqDtoUser.ProblemId(),submissionReqDtoUser.language());
        //create submission
        Problem problem = problemRepo.findById(submissionReqDtoUser.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        //format the sourceCode
        SubmissionReqDto submissionReqDto = codeFormatting.SubmissionSourceCodeFormat(problem,submissionReqDtoUser);
        System.out.println(submissionReqDto);
        //check TestCases
        List<TestCase> testCases = testCaseRepo.findAllByProblemId(problem.getId());
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("TestCase Not Found For these Problem");
        Submission submission = submissionMapper.mapToSubmissionEntity(submissionReqDto.sourceCode(),submissionReqDto.language(), user_email,problem);
        Submission savedSubmission =  submissionEntityDBService.save(submission);
        //DTO from Execution service
        List<ExecutorReqDto> Executionlist = executionMapper.mapToExecutionReq(submission,testCases);
        List<SubmissionTestResult> submissionTestResults = iExecutorService.executeCode(Executionlist,savedSubmission);
        return savedSubmission.getId();
    }

    @Transactional(readOnly = true)
    @Override
    public SubmissionCodeSpaceViewDto getSubmission(Long submissionId,String email) {
        Submission submission = submissionRepo.findSubmissionByIdAndUser(submissionId,email)
                .orElseThrow(()->new ResourceNotFoundException("submission Not found of This submissionId"));
        return submissionMapper.mapToSubmissionCodeSpaceView(submission);
    }

    @Transactional(readOnly = true)
    @Override
    public List<SubmissionUserProfileView> getAllSubmission(String user_email) {
        List<Submission> submissions = submissionRepo.findSubmissionByUser(user_email);
        return submissions.stream().map(res->submissionMapper
                .mapToSubmissionUserProfileView(res.getProblem().getTitle(),res.getSubmittedAt())).toList();
    }
    @Transactional(readOnly = true)
    @Override
    public List<MySubmissionViewDto> getAllSubmissionOnMySubmissionView(String user_email,int pageNo,int pageLimit) {
        Pageable pageable = PageRequest.of(pageNo,pageLimit);
        List<Submission> submissions = submissionRepo.findSubmissionByUser(user_email,pageable);
        if(submissions==null) throw new ResourceNotFoundException("Submission Not Found");
        return submissions.stream().map(res-> new MySubmissionViewDto(
                res.getProblem().getTitle(),
                res.getProblem().getTopic(),
                res.getLang(),
                res.getProblem().getDifficulty(),
                res.getExecutionTime(),
                res.getStatus(),
                Duration.between(res.getSubmittedAt(),LocalDateTime.now()).toDays()
        ) ).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public List<GetSubmissionByProblemView> getAllSubmissionOfProblem(Long problemId,String email) {
        List<Submission> submission = submissionRepo.findSubmissionByProblemIdAndUserEmail(problemId,email);
        if(submission.isEmpty()) return List.of();
        return submission.stream().map(submissionMapper::mapToGetSubmissionView).toList();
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
