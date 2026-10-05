package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.service.IRunCodeService;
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
    private final IRunCodeService iRunCodeService;
    private final CurrentUserProvider currentUserProvider;
    private final SimpMessagingTemplate simpMessagingTemplate;


    //User create Submission
    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> createSubmission(@RequestBody SubmissionReqDto submissionReqDto,@AuthenticationPrincipal Jwt jwt){
        System.out.println(submissionReqDto.sourceCode());
        String email = jwt.getClaims().get("email").toString();
        Long submissionId = iSubmissionService.createSubmission(email,submissionReqDto);
        if(submissionId==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(submissionId);
    }

    //User see all his Submission in his Profile
    @GetMapping(value = "/") //Do not Expose UserId in url After Authentication extract Userid from auth
    public ResponseEntity<?> getAllSubmission(@AuthenticationPrincipal Jwt jwt){
        String email = jwt.getClaims().get("email").toString();
        List<SubmissionUserProfileView> submissionResDto = iSubmissionService.getAllSubmission(email);
        if(submissionResDto==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(submissionResDto);
    }

    //User see all his Submission in his Profile
    @GetMapping(value = "/mysubmission") //Do not Expose UserId in url After Authentication extract Userid from auth
    public ResponseEntity<?> getMySubmissionView(
            @RequestParam(required = false,defaultValue = "0") int pageNo,
            @RequestParam(required = false,defaultValue = "10") int pageLimit,
            @AuthenticationPrincipal Jwt jwt){
        String email = jwt.getClaims().get("email").toString();
        List<MySubmissionViewDto> submissionResDto = iSubmissionService.getAllSubmissionOnMySubmissionView(email,pageNo,pageLimit);
        return ResponseEntity.status(HttpStatus.OK).body(submissionResDto);
    }

    //User can see his own Submission for particular problem but Only own
    @GetMapping(value = "/problem/{problemId}")
    public ResponseEntity<?> getAllSubmissionOfProblem(@PathVariable @NotNull(message = "problemId Never be empty") Long problemId,@AuthenticationPrincipal Jwt jwt){
        String email = jwt.getClaims().get("email").toString();
        List<GetSubmissionByProblemView> view = iSubmissionService.getAllSubmissionOfProblem(problemId,email);
        return ResponseEntity.status(HttpStatus.OK).body(view);
    }

    //When user click On Submission
    @GetMapping(value = "/{submissionId}",version = "1.0")
    public ResponseEntity<?> getSubmission(@PathVariable @NotNull(message = "submissionId Never be Null") Long submissionId,@AuthenticationPrincipal Jwt jwt){
        String email = jwt.getClaims().get("email").toString();
        SubmissionCodeSpaceViewDto submissionCodeSpaceViewDto = iSubmissionService.getSubmission(submissionId,email);
        return ResponseEntity.status(HttpStatus.OK).body(submissionCodeSpaceViewDto);
    }

    @PostMapping(value = "/run",version = "1.0")
    public ResponseEntity<?> run(@RequestBody RunReqDto runReqDto,@AuthenticationPrincipal Jwt jwt){
        String user_email = jwt.getClaims().get("email").toString();
        RunFinalResponseDto runResultResDto = iRunCodeService.runSubmission(user_email,runReqDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(runResultResDto);
    }

    @PostMapping("/check")
    public void checkResult(@AuthenticationPrincipal Jwt jwt){
        simpMessagingTemplate.convertAndSendToUser(jwt.getClaims().get("email").toString()
                ,"/queue/submissions","Hello User"+jwt.getClaims().get("email"));
    }

}
