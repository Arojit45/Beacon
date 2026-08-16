package com.beacon.codeservice.problem.controller;

import com.beacon.codeservice.problem.dto.ProblemDto;
import com.beacon.codeservice.problem.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/problem")
@RequiredArgsConstructor
public class ProblemController {
    private final ProblemService problemService;
    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problem(ProblemDto problemDto){
        boolean res = problemService.createService(problemDto);
        if(res) return ResponseEntity.status(HttpStatus.CREATED).body("problem is created sucessfully");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem creation is Not sucessfull");
    }
    @GetMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problem(@RequestParam Long problemId,
                                     @RequestParam String title,
                                     @RequestParam String description,
                                     @RequestParam String topic
    ){
        List<ProblemDto> ans = problemService.getService(problemId,title,description,topic);

    }
}
