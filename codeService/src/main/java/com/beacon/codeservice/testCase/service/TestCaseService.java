package com.beacon.codeservice.testCase.service;

import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.dto.TestReqDto;

import java.util.List;

public interface TestCaseService {
    public TestCaseResDto createTestCaseService(Long problemId, TestReqDto testReqDto);
    public List<TestCaseResDto> getAllTestcaseOfProblem(Long problemId);
    public List<TestCaseResDto> getAllValidTestCaseForUser(Long problemId);
    public boolean updateTestCase(Long testcaseId,TestReqDto testReqDto);
    public boolean deleteTestCase(Long testcaseId);

}
