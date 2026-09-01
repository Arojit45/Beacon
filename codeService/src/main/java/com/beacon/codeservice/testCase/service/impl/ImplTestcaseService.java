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
import com.beacon.codeservice.testCase.service.helper.HelperTestCaseService;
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
    private final HelperTestCaseService helper;

    @Transactional
    @Override
    public boolean createTestCaseService(Long problemId, List<TestReqDto> testReqDto) {
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        List<TestCase> testCase = testReqDto.stream().map(
                res->testCaseMapper.mapTestcaseDtoToTestCaseWithVisibilityEntity(res.input(),res.expectedOutput(),res.testCaseVisibility(),problem)).toList();
        List<TestCase> testCases = testCaseRepo.saveAll(testCase);
        return !testCase.isEmpty();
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
        List<TestCase> testCases = testCaseRepo.findAllTestCaseByTestVisibility(problemId, TestCaseVisibility.PRIVATE);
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
                && helper.TestCaseVisibilityValidation(testCase.getProblem().getId(),testReqDto.testCaseVisibility()))
            throw new TestCaseVisibilityTypeOutOfBound("This problem already have 3 Example type testcases");
        testCase.setVisibility(testReqDto.testCaseVisibility());
        return true;
    }

    @Transactional
    @Override
    public boolean deleteTestCase(Long problemId,Long testcaseId) {
        //First check the count of Example testcases;
        int count = testCaseRepo.testVisibilityCount(problemId,TestCaseVisibility.EXAMPLE);
        if(count>1) testCaseRepo.deleteTestCaseById(testcaseId);
        else throw new RuntimeException("AtLeast 1 Example type visibility testcase Needed");
        return true;
    }

}
