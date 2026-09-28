package com.beacon.codeservice.submission.controller;

import com.beacon.codeservice.submission.service.implSubmission.SubmissionFinalResult;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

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
