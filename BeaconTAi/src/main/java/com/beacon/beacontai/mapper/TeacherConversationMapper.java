package com.beacon.beacontai.mapper;

import com.beacon.beacontai.Enum.MessageRole;
import com.beacon.beacontai.dto.ProblemResDto;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.entity.TeacherConversation;
import com.beacon.beacontai.entity.TeacherMessages;
import com.beacon.beacontai.security.CurrentUserProvider;
import org.springframework.stereotype.Component;

@Component
public class TeacherConversationMapper {

    public TeacherConversation mapToTeacherConversationEntity(TeacherAiReqDto teacherAiReqDto, ProblemResDto problemResDto,String userEmail){
        TeacherConversation teacherConversation = new TeacherConversation();
        teacherConversation.setTitle(problemResDto.getTitle());
        teacherConversation.setProblemId(teacherAiReqDto.problemId());
        teacherConversation.setUserEmail(userEmail);
        return teacherConversation;
    }
    public TeacherMessages mapToteacherMessages(String message, TeacherConversation convId, MessageRole role){
        TeacherMessages teacherMessages = new TeacherMessages();
        teacherMessages.setConversation(convId);
        teacherMessages.setRole(role);
        teacherMessages.setContent(message);
        return teacherMessages;
    }
}
