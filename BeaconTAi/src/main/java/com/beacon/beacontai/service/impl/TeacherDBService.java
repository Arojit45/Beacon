package com.beacon.beacontai.service.impl;

import com.beacon.beacontai.Enum.MessageRole;
import com.beacon.beacontai.dto.ProblemResDto;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.entity.TeacherConversation;
import com.beacon.beacontai.entity.TeacherMessages;
import com.beacon.beacontai.repo.TeacherConversationRepo;
import com.beacon.beacontai.repo.TeacherMessageRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class TeacherDBService {
    private final TeacherConversationRepo teacherConversationRepo;
    private final TeacherMessageRepo teacherMessageRepo;
    @Transactional
    public TeacherConversation save(ProblemResDto problemResDto,String userKeycloakId){
        TeacherConversation teacherConversation = new TeacherConversation();
        teacherConversation.setProblemId(problemResDto.getProblemId());
        teacherConversation.setUserId(userKeycloakId);
        teacherConversation.setProblemTopic(problemResDto.getTopic());
        return teacherConversationRepo.save(teacherConversation);
    }
    @Transactional
    public TeacherMessages saveMessage(TeacherConversation teacherConversation, String userMessage, MessageRole messageRole){
        TeacherMessages teacherMessages = new TeacherMessages();
        teacherMessages.setConversation(teacherConversation);
        teacherMessages.setRole(messageRole);
        teacherMessages.setContent(userMessage);
        return teacherMessageRepo.save(teacherMessages);
    }
}
