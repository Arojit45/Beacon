package com.beacon.codeservice.problem.controller;

import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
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
    public ResponseEntity<?> problemCreate(ProblemReqDto problemReqDto){
        ProblemResDto res = problemService.createService(problemReqDto);
        if(res==null||res.problemId()==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem is Not created sucessfully");
        return ResponseEntity.status(HttpStatus.CREATED).body("problem creation is sucessfull");
    }

    @GetMapping(value = "/all",version = "1.0")
    public ResponseEntity<?> problemGetAll(@RequestParam String title,
                                     @RequestParam String description,
                                     @RequestParam String topic
    ){
        List<ProblemReqDto> ans = problemService.getAllProblem(title,description,topic);
        if(ans.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        return ResponseEntity.status(HttpStatus.OK).body(ans);
    }

    @GetMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problemGet(@RequestParam Long problemId
    ){
        ProblemReqDto problem = problemService.getProblemById(problemId);
        if(problem.title()==null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        return ResponseEntity.status(HttpStatus.OK).body(problem);
    }

    @PutMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problemUpdate(@RequestParam Long problemId){
        boolean problem =  problemService.problemIsUpdated(problemId);
        if(problem) return ResponseEntity.status(HttpStatus.OK).body("problem is updated");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem is Not able to Update");
    }

    @DeleteMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problemDelete(@RequestParam Long problemId){
        boolean problem =  problemService.problemIsDeleted(problemId);
        if(problem) return ResponseEntity.status(HttpStatus.OK).body("problem is deleted");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem is Not able to deleted");
    }
}
