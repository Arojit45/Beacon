package com.beacon.codeservice.testCase.service.helper;

import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class HelperTestCaseService {
    private final TestCaseRepo testCaseRepo;
    public boolean TestCaseVisibilityValidation(Long problemId, TestCaseVisibility visibility){
        int count = testCaseRepo.testVisibilityCount(problemId, visibility);
        return count >= 3;
    }
}
