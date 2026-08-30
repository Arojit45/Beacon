package com.beacon.codeservice.testCase.service.impl;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.constent.TestcaseConstent;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.exception.TestCaseNotFoundException;
import com.beacon.codeservice.testCase.exception.TestCaseVisibilityTypeOutOfBound;
import com.beacon.codeservice.testCase.mapper.TestCaseMapper;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import com.beacon.codeservice.testCase.service.TestCaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ImplTestcaseService implements TestCaseService {
    private final TestCaseRepo testCaseRepo;
    private final ProblemRepo problemRepo;
    private final TestCaseMapper testCaseMapper;

    @Transactional
    @Override
    public TestCaseResDto createTestCaseService(Long problemId, TestReqDto testReqDto) {
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        TestCase testCase = testCaseMapper.mapTestcaseDtoToTestCaseEntity(testReqDto.input(),testReqDto.expectedOutput(),problem);
        if( testReqDto.testCaseVisibility()== TestCaseVisibility.EXAMPLE && TestCaseVisibilityValidation(problemId, String.valueOf(testReqDto.testCaseVisibility())))
            throw new TestCaseVisibilityTypeOutOfBound("This problem already have 3 Example type testcases");
        testCase.setVisibility(testReqDto.testCaseVisibility());
        return testCaseMapper.mapTestEntityToTestCaseResDto(testCaseRepo.save(testCase));
    }

    @Override
    public List<TestCaseResDto> getAllTestcaseOfProblem(Long problemId) {
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        List<TestCase> testCases = testCaseRepo.findAllByProblemId(problemId);
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("Tests Not Found of these testId");
        return testCases.stream().map(testCaseMapper::mapTestEntityToTestCaseResDto).collect(Collectors.toList());
    }

    @Override
    public List<TestCaseResDto> getAllValidTestCaseForUser(Long problemId) {
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        List<TestCase> testCases = testCaseRepo.findAllTestCaseByTestVisibility(problemId, TestcaseConstent.TestVisibilityDefault);
        if(testCases.isEmpty()) throw new TestCaseNotFoundException("Tests Not Found of these testId");
        return testCases.stream().map(testCaseMapper::mapTestEntityToTestCaseResDto).collect(Collectors.toList());
    }

    @Transactional
    @Override
    public boolean updateTestCase(Long testcaseId,TestReqDto testReqDto) {
        TestCase testCase = testCaseRepo.findById(testcaseId).orElseThrow(()->new TestCaseNotFoundException("Testcase Not Found"));
        testCase.setExpectedOutput(testReqDto.expectedOutput());
        testCase.setInput(testReqDto.input());
        if( testCase.getVisibility()!=testReqDto.testCaseVisibility() && testReqDto.testCaseVisibility()== TestCaseVisibility.EXAMPLE
                && TestCaseVisibilityValidation(testCase.getProblem().getId(), String.valueOf(testReqDto.testCaseVisibility())))
            throw new TestCaseVisibilityTypeOutOfBound("This problem already have 3 Example type testcases");
        testCase.setVisibility(testReqDto.testCaseVisibility());
        return true;
    }

    @Transactional
    @Override
    public boolean deleteTestCase(Long testcaseId) {
        return testCaseRepo.deleteTestCaseById(testcaseId);
    }

    private boolean TestCaseVisibilityValidation(Long problemId, String visibility){
        int count = testCaseRepo.testVisibilityCount(problemId, visibility);
        return count >= 3;
    }
}
