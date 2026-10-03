package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.service.IRunCodeService;
import com.beacon.codeservice.submission.service.ISubmissionService;
import com.beacon.codeservice.submission.service.InternalSubmissionService;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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
@RequestMapping("/inter")
@RequiredArgsConstructor
public class InternalSubmissionController {
    private final ISubmissionService iSubmissionService;
    private final IRunCodeService iRunCodeService;
    private final CurrentUserProvider currentUserProvider;
    private final SimpMessagingTemplate simpMessagingTemplate;
    private final InternalSubmissionService internalSubmissionService;

     //User can see Submission problem wise but Only own
    @GetMapping(value = "/userservice")
    public ResponseEntity<?> getAllSubmissionOfProblem(@RequestParam("User_email") String User_email){
        return ResponseEntity.status(HttpStatus.OK).body(internalSubmissionService.getTop5TopicUserSolveMostProblem(User_email));
    }

}
