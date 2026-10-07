package com.beacon.beacontai.service;

import com.beacon.beacontai.dto.TeacherAiConversationResDto;
import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.entity.TeacherMessages;

import java.util.List;

public interface ITeacherService {
    public TeacherAiConversationResDto conversation(TeacherAiReqDto teacherAiReqDto, String userKeycloakId);
    public List<TeacherAiResDto> pastMessages(Long problemId,String userKeycloakId);
}
