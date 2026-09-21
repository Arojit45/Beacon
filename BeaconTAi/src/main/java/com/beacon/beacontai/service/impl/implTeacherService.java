package com.beacon.beacontai.service.impl;

import com.beacon.beacontai.Enum.MessageRole;
import com.beacon.beacontai.client.BeaconAiClient;
import com.beacon.beacontai.dto.ProblemResDto;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.entity.TeacherConversation;
import com.beacon.beacontai.entity.TeacherMessages;
import com.beacon.beacontai.exception.handler.ResourceNotFoundException;
import com.beacon.beacontai.mapper.TeacherConversationMapper;
import com.beacon.beacontai.repo.TeacherConversationRepo;
import com.beacon.beacontai.repo.TeacherMessageRepo;
import com.beacon.beacontai.service.ITeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.retry.RetryOperations;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class implTeacherService implements ITeacherService {
    private final RetryOperations retryOperations;
    @Value("${app.config.baseUrl}")
    private String baseUrl;
    private final TeacherConversationRepo teacherConversationRepo;
    private final TeacherConversationMapper teacherConversationMapper;
    private final TeacherMessageRepo teacherMessageRepo;
    @Override
    public TeacherAiResDto conversation(TeacherAiReqDto teacherAiReqDto,String userEmail) {
        BeaconAiClient beaconAiClient = new BeaconAiClient();
        ProblemResDto problemResDto = beaconAiClient.restProblemServer(baseUrl,teacherAiReqDto.problemId());
        if(problemResDto==null) throw new ResourceNotFoundException("Problem Not found");
        TeacherConversation teacherConversation = teacherConversationMapper.mapToTeacherConversationEntity(teacherAiReqDto,problemResDto,userEmail);
        TeacherConversation savedTeacherConversation =teacherConversationRepo.save(teacherConversation);
        //Now save the conversation of User pov
        TeacherMessages teacherMessages = teacherConversationMapper.mapToteacherMessages(teacherAiReqDto.userMessage(),savedTeacherConversation, MessageRole.USER);
        teacherMessageRepo.save(teacherMessages);
        //set to send to Ai
        return null;

    }
}
