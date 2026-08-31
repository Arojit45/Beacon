package com.beacon.codeservice.testCase.mapper;

import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.dto.ProblemSummaryDto;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.exception.TestCaseVisibilityTypeOutOfBound;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import com.beacon.codeservice.testCase.service.helper.HelperTestCaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TestCaseMapper {
    private final HelperTestCaseService helperTestCaseService;
    public TestCase mapTestcaseDtoToTestCaseWithVisibilityEntity(String stdin, String Output,TestCaseVisibility  testCaseVisibility, Problem problem){
        TestCase testCase = new TestCase();
        testCase.setInput(stdin);
        testCase.setProblem(problem);
        testCase.setExpectedOutput(Output);
        if( TestCaseVisibility.EXAMPLE==testCaseVisibility && helperTestCaseService.TestCaseVisibilityValidation(problem.getId(), testCaseVisibility))
            throw new TestCaseVisibilityTypeOutOfBound("This problem already have 3 Example type testcases");
        testCase.setVisibility(testCaseVisibility);
        return testCase;
    }
    public TestCase mapTestcaseDtoToTestCaseEntity(String stdin, String Output, Problem problem){
        TestCase testCase = new TestCase();
        testCase.setInput(stdin);
        testCase.setProblem(problem);
        testCase.setExpectedOutput(Output);
        return testCase;
    }

    public TestCaseResDto mapTestEntityToTestCaseResDto(TestCase testCase){
        return new TestCaseResDto(testCase.getId(),testCase.getInput(),
                testCase.getExpectedOutput(),testCase.getVisibility(),
                new ProblemSummaryDto(testCase.getProblem().getId(),
                        testCase.getProblem().getTitle()));
    }


}
