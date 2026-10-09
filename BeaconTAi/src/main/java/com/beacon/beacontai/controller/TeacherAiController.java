package com.beacon.beacontai.controller;

import com.beacon.beacontai.config.AiConfig;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.service.ITeacherService;
import com.google.genai.Chat;
import com.google.genai.Client;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/teacher")
@RequiredArgsConstructor
@Validated
public class TeacherAiController {
    private final ITeacherService iTeacherService;
    private final ChatClient client;

    @PostMapping(value = "/chat",version = "1.0")
    public ResponseEntity<?> teacherChat(@RequestBody @Valid TeacherAiReqDto teacherAiReqDto,@AuthenticationPrincipal Jwt jwt){
        String userId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iTeacherService.conversation(teacherAiReqDto,userId));
    }

    @GetMapping(value = "/past/{problemId}",version = "1.0")
    public ResponseEntity<?> teacherPast(@PathVariable @Min(0) @Max(1000) Long problemId , @AuthenticationPrincipal Jwt jwt){
        String userId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iTeacherService.pastMessages(problemId,userId));
    }
}
