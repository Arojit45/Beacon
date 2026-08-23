package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.dto.SubmissionResDto;
import com.beacon.codeservice.submission.service.ISubmissionService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequestMapping("/submission")
@RequiredArgsConstructor
public class SubmissionController {
    private final ISubmissionService iSubmissionService;

    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> createSubmission(@RequestBody SubmissionReqDto submissionReqDto, Authentication authentication){
        Long UserId = Long.valueOf(authentication.getName());
        SubmissionResDto submissionResDto = iSubmissionService.createSubmission(UserId,submissionReqDto);
        if(submissionResDto==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(submissionResDto);
    }

    @GetMapping(value = "/{submissionId}",version = "1.0")
    public ResponseEntity<?> getSubmission(@PathVariable @NotNull(message = "submissionId Never be Null") Long submissionId){
        SubmissionResDto submissionResDto = iSubmissionService.getSubmission(submissionId);
        if(submissionResDto==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        return ResponseEntity.status(HttpStatus.OK).body(submissionResDto);
    }
}
