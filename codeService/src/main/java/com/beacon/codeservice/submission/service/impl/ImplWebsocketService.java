package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.security.CurrentUserProvider;
import com.beacon.codeservice.security.dto.CurrentUserDto;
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
        System.out.println("Come to Push"+submissionExecuteResDto);
        messagingTemplate.convertAndSendToUser(
                email,"/queue/submission/"+submissionExecuteResDto.id(),
                submissionExecuteResDto
        );
    }
}
