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

    public TestCase mapTestcaseDtoToTestCaseEntity(String stdin,String Output, Problem problem){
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
