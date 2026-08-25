package com.beacon.codeservice.testCase.mapper;

import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.testCase.dto.ProblemSummaryDto;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import org.springframework.stereotype.Component;

@Component
public class TestCaseMapper {

    public TestCase mapTestcaseDtoToTestCaseEntity(TestReqDto testReqDto, Problem problem){
        String expectedOutput;
        if(testReqDto.expectedOutput()==null) expectedOutput = null;
        else expectedOutput = testReqDto.expectedOutput();
        TestCase testCase = new TestCase();
        testCase.setInput(testReqDto.input());
        testCase.setProblem(problem);
        testCase.setExpectedOutput(expectedOutput);
        return testCase;
    }

    public TestCaseResDto mapTestEntityToTestCaseResDto(TestCase testCase){
        return new TestCaseResDto(testCase.getId(),testCase.getInput(),
                testCase.getExpectedOutput(),testCase.getVisibility(),
                new ProblemSummaryDto(testCase.getProblem().getId(),
                        testCase.getProblem().getTitle()));
    }

}
