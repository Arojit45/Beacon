package com.beacon.beacontai.service;

import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;

public interface ITeacherService {
    public TeacherAiResDto conversation(TeacherAiReqDto teacherAiReqDto,String userEmail);
}
