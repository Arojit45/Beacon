package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.service.ISubmissionService;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/submission")
@RequiredArgsConstructor
public class SubmissionController {
    private final ISubmissionService iSubmissionService;
    private final CurrentUserProvider currentUserProvider;
    private final SimpMessagingTemplate simpMessagingTemplate;


    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> createSubmission(@RequestBody SubmissionReqDto submissionReqDto){
        System.out.println(submissionReqDto.language());
        Long submissionId = iSubmissionService.createSubmission(currentUserProvider.getCurrentUser().email(),submissionReqDto);
        if(submissionId==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(submissionId);
    }

    @GetMapping(value = "/") //Do not Expose UserId in url After Authentication extract Userid from auth
    public ResponseEntity<?> getAllSubmission(){
        List<SubmissionUserProfileView> submissionResDto = iSubmissionService.getAllSubmission(currentUserProvider.getCurrentUser().email());
        if(submissionResDto==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(submissionResDto);
    }

    @GetMapping(value = "/{problemId}")
    public ResponseEntity<?> getAllSubmissionOfProblem(@PathVariable @NotNull(message = "problemId Never be empty") Long problemId){
        List<SubmissionResDto> submissionExecuteResDto = iSubmissionService.getAllSubmissionOfProblem(problemId);
        if(submissionExecuteResDto ==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(submissionExecuteResDto);
    }

    @GetMapping(value = "/{submissionId}",version = "1.0")
    public ResponseEntity<?> getSubmission(@PathVariable @NotNull(message = "submissionId Never be Null") Long submissionId){
        SubmissionResDto submissionExecuteResDto = iSubmissionService.getSubmission(submissionId);
        if(submissionExecuteResDto ==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(submissionExecuteResDto);
    }
    @PostMapping(value = "/run",version = "1.0")
    public ResponseEntity<?> run(@RequestBody RunReqDto runReqDto,String user_email){
//        Long UserId = Long.valueOf(authentication.getName());
        RunResultResDto runResultResDto = iSubmissionService.runSubmission(user_email,runReqDto);
        if(runResultResDto ==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(runResultResDto);
    }
    @PostMapping("/check")
    public void checkResult(@AuthenticationPrincipal Jwt jwt){
        simpMessagingTemplate.convertAndSendToUser(jwt.getClaims().get("email").toString()
                ,"/queue/submissions","Hello User"+jwt.getClaims().get("email"));
    }
}
