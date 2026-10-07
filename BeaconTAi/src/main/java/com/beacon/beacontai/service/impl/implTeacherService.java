package com.beacon.beacontai.service.impl;

import com.beacon.beacontai.dto.ProblemResDto;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.entity.TeacherConversation;
import com.beacon.beacontai.repo.TeacherConversationRepo;
import com.beacon.beacontai.service.ITeacherService;
import com.beacon.beacontai.service.api.GetAccessTokenFromKeycloak;
import com.beacon.beacontai.service.codeService_apis.CodeSpaceClient;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.MessageType;
import org.springframework.core.retry.RetryOperations;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class implTeacherService implements ITeacherService {
    private final RetryOperations retryOperations;
    private final TeacherConversationRepo teacherConversationRepo;
    private final GetAccessTokenFromKeycloak getAccessTokenFromKeycloak;
    private final CodeSpaceClient client;
    private final TeacherDBService teacherDBService;
    private final UserPromptTemplate userPromptTemplate;
    private final TeacherAiService teacherAiService;
    private final ChatMemory chatMemory;
    @Override
    public TeacherAiResDto conversation(TeacherAiReqDto teacherAiReqDto,String userKeycloakId) {
        String accessToken = getAccessTokenFromKeycloak.getAccessToken();
        ProblemResDto problemResDto = client.getAllProblemsInfo(teacherAiReqDto.problemId(),accessToken);
        TeacherConversation savedTeacherConversation = teacherConversationRepo.findTeacherConversationByUserIdAndProblemId(userKeycloakId,problemResDto.getProblemId());
        if(savedTeacherConversation==null){
            savedTeacherConversation = teacherDBService.save(problemResDto,userKeycloakId);
        }
        System.out.println(savedTeacherConversation);
        //Same Message For User
        String userPromptConstruct = userPromptTemplate.build(problemResDto,teacherAiReqDto);
        System.out.println(userPromptConstruct);
        String message = teacherAiService.connect(savedTeacherConversation.getId(),userPromptConstruct);
        return new TeacherAiResDto("Teacher",message);
    }

    @Override
    public List<TeacherAiResDto> pastMessages(Long problemId, String userKeycloakId) {
        TeacherConversation conversation = teacherConversationRepo.findTeacherConversationByUserIdAndProblemId(userKeycloakId,problemId);
        if(conversation==null) return List.of();
        List<Message> messages = chatMemory.get(String.valueOf(conversation.getId()));
        return messages.stream()
                .map(message -> {
                            if (message.getMessageType() == MessageType.ASSISTANT) {
                               return new TeacherAiResDto(
                                        "Teacher",
                                        message.getText()
                                );
                            }
                            else return new TeacherAiResDto(
                                    "me",
                                    message.getText()
                            );
                        }
                )
                .toList();
    }
}
