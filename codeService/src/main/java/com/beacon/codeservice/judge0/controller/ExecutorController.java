package com.beacon.codeservice.judge0.controller;

import com.beacon.codeservice.judge0.dto.JudgeReqDto;
import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.judge0.service.IExecutorService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/compiler")
@RequiredArgsConstructor
public class ExecutorController {
    private final IExecutorService judge0Service;
    @PostMapping("/run")
    public JudgeSubmissionsResDto runcode(@RequestBody JudgeReqDto judgeReqDto){
        return judge0Service.executeCode(judgeReqDto);
    }

}
