package com.beacon.codeservice.judge0.controller;

import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeResDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.dto.JudgeTokenResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/judge0")
@RequiredArgsConstructor
@Slf4j
public class ExecutorController {
    private final IExecutorService judge0Service;

    @PutMapping("/callback")
    public ResponseEntity<Void> handleCallback(@RequestBody JudgeTokenResDto payload) {
        log.trace("Res come to the callback url from Judge0");
        judge0Service.process(payload);
        return ResponseEntity.ok().build();
    }

}
