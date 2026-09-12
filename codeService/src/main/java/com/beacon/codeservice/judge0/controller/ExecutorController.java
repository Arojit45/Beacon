package com.beacon.codeservice.judge0.controller;

import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeResDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.dto.JudgeTokenResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/judge0/")
@RequiredArgsConstructor
public class ExecutorController {
    private final IExecutorService judge0Service;

    @PostMapping("/callback")
    public ResponseEntity<Void> handleCallback(@RequestBody JudgeTokenResDto payload) {
        judge0Service.process(payload);
        return ResponseEntity.ok().build();
    }

}
