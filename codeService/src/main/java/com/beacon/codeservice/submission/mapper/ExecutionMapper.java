package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.judge0.dto.ExecutorReqDto;
import com.beacon.codeservice.submission.dto.ExecutionReqDto;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.testCase.entity.TestCase;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class ExecutionMapper {
    public List<ExecutorReqDto> mapToExecutionReq(Submission submission, List<TestCase> testCases){
        List<ExecutorReqDto> list = new ArrayList<>();
        testCases.stream().map(testCase -> {
            list.add(new ExecutorReqDto(
                    submission.getSourceCode(),
                    submission.getLang(),
                    testCase.getInput(),
                    testCase.getExpectedOutput(),
                    testCase.getProblem().getTimeLimit(),
                    testCase.getProblem().getMemoryLimit())
            );
            return list;
        });
        return list;
    }
}
