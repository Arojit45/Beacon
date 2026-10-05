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

import java.util.UUID;

@RestController
@RequestMapping("/judge0")
@RequiredArgsConstructor
@Slf4j
public class ExecutorController {
    private final IExecutorService judge0Service;

    @PutMapping(value = "/callback/{resultId}")
    public void handleCallback(@PathVariable UUID resultId, @RequestBody JudgeTokenResDto payload) {
        System.out.println(payload.time());
        System.out.println(payload.status());
        System.out.println(payload.expected_output());
        System.out.println(payload.stdout());
        System.out.println(payload.stderr());
        judge0Service.process(payload,resultId);
        return;
    }

}
