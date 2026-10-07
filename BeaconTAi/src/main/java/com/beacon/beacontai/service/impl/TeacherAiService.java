package com.beacon.beacontai.service.impl;

import com.beacon.beacontai.dto.ProblemResDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.entity.TeacherMessages;
import com.google.genai.Client;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@Slf4j
public class TeacherAiService {
    private ChatClient GeminiChatClient;
    @Value("classpath:/PromptTemplate/Beacon_Ai_Teacher")
    Resource systemPrompt;
    private TeacherAiService(@Qualifier("googleClient") ChatClient geminiChatClient) {
        GeminiChatClient = geminiChatClient;
    }
    public String connect(Long conversationId,String userPrompt){
        System.out.println("SystemMessages"+systemPrompt);
        String message = "";
        try {
            message = GeminiChatClient.prompt()
                    .advisors(advisorSpec -> advisorSpec.param(ChatMemory.CONVERSATION_ID,conversationId))
                    .system(systemPrompt)
                    .user(userPrompt)
                    .call().content();
        }
        catch (Exception e){
            System.out.println("SomeThing Went Wrong in GeminChat");
            log.debug(e.getMessage());
            throw new RuntimeException(e.getMessage());
        }
        return message;
    }
}
