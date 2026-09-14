package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.submission.dto.SubmissionResDto;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.service.impl.SubmissionFinalResult;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

import java.util.List;

@Controller
@RequiredArgsConstructor
public class WebSocketController {
    private final SubmissionFinalResult submissionFinalResult;
    @MessageMapping("/submission/{submissionId}/result")
    public void checkResult(@DestinationVariable Long submissionId){
        submissionFinalResult.checkAndSendResult(submissionId);
        return;
    }
}
