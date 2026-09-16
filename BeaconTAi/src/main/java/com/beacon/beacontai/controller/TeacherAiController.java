package com.beacon.beacontai.controller;

import com.beacon.beacontai.dto.TeacherAiReqDto;
import com.beacon.beacontai.dto.TeacherAiResDto;
import com.beacon.beacontai.service.ITeacherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/teacher")
@RequiredArgsConstructor
@Validated
public class TeacherAiController {
    private final ITeacherService iTeacherService;

    @PostMapping("/")
    public ResponseEntity<?> teacherController(@RequestBody @Valid TeacherAiReqDto teacherAiReqDto){
        return ResponseEntity.status(HttpStatus.OK).body("Hello");
//        return ResponseEntity.status(HttpStatus.OK).body(iTeacherService.conversation(teacherAiReqDto));
    }
    @GetMapping("/")
    public ResponseEntity<?> Controller(){
        return ResponseEntity.status(HttpStatus.OK).body("Hello");
//        return ResponseEntity.status(HttpStatus.OK).body(iTeacherService.conversation(teacherAiReqDto));
    }
}
