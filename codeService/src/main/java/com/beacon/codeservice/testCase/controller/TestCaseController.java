package com.beacon.codeservice.testCase.controller;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.dto.TestReqDto;
import com.beacon.codeservice.testCase.service.TestCaseService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/testcase")
@RequiredArgsConstructor
@Validated
public class TestCaseController {
    private final TestCaseService itestCaseService;
    private final CurrentUserProvider currentUserProvider;

    @PostMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> createTestcase(@PathVariable @Min(0) @Max(1000) @Valid @NotNull(message = "problemId is never be empty") Long problemId, @RequestBody List< TestReqDto> testReqDto){
        boolean testCaseResDto = itestCaseService.createTestCaseService(problemId,testReqDto);
        if(!testCaseResDto) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(true +"Created Sucessfully");
    }

    @GetMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> getTestcasesForAdmin(@PathVariable @Min(0) @Max(1000) @NotNull(message = "problemId is never be empty") Long problemId){
        List<TestCaseResDto> testCases = itestCaseService.getAllTestcaseOfProblem(problemId);
        if(testCases.isEmpty()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(testCases);
    }

    @GetMapping(value = "/user/{problemId}",version = "1.0")
    public ResponseEntity<?> getTestcasesForUser(@PathVariable @Min(0) @Max(1000) @NotNull(message = "problemId is never be empty") Long problemId){
        List<TestCaseResDto> testCases = itestCaseService.getAllValidTestCaseForUser(problemId);
        if(testCases.isEmpty()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(testCases);
    }

    @PutMapping(value = "/{testCaseId}",version = "1.0")
    public ResponseEntity<?> updateTestCase(@PathVariable @Min(1) @Max(9999) @NotNull(message = "testCaseId is never be empty") Long testCaseId,@RequestBody TestReqDto testReqDto){
        boolean isTestcaseUpdate = itestCaseService.updateTestCase(testCaseId,testReqDto);
        if(!isTestcaseUpdate) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Unsuccessfull");
        return ResponseEntity.status(HttpStatus.OK).body("Update IS Sucessfull");
    }

    @DeleteMapping(value = "/{problemId}/{testCaseId}",version = "1.0")
    public ResponseEntity<?> deleteTestCase(@PathVariable @Min(0) @Max(1000) @NotNull(message = "ProblemId Never be null") Long problemId
            , @PathVariable @Min(1) @Max(9999) @NotNull(message = "testCaseId is never be empty") Long testCaseId){
        boolean isTestcaseUpdate = itestCaseService.deleteTestCase(problemId,testCaseId);
        if(!isTestcaseUpdate) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("delete is not successfull");
        return ResponseEntity.status(HttpStatus.OK).body("delete is Successfully");
    }
}
