package com.beacon.beacontai.controller;

import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.service.ITeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/teacher")
@RequiredArgsConstructor
public class TeacherAiController {
    private final ITeacherService iTeacherService;

    @PostMapping("/")
    public ResponseEntity<?> teacherController(@RequestBody TeacherAiReqDto teacherAiReqDto){
        return ResponseEntity.status(HttpStatus.OK).body(iTeacherService.conversation(teacherAiReqDto));
    }
}
