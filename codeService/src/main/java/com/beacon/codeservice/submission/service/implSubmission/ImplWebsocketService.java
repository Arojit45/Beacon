package com.beacon.codeservice.submission.service.implSubmission;

import com.beacon.codeservice.submission.dto.SubmissionExecuteResDto;
import com.beacon.codeservice.submission.service.IWebSocketService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ImplWebsocketService implements IWebSocketService {
    private final SimpMessagingTemplate messagingTemplate;
    @Override
    public void sendResult(String email, SubmissionExecuteResDto submissionExecuteResDto) {
        System.out.println("Come for Push:"+email);
        messagingTemplate.convertAndSendToUser(
                email,"/queue/submissions",
                submissionExecuteResDto
        );
    }
}
