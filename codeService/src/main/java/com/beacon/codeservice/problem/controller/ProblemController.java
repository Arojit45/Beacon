package com.beacon.codeservice.problem.controller;

import com.beacon.codeservice.problem.dto.AllProblemForDashboardView;
import com.beacon.codeservice.problem.dto.ProblemCodeSpaceViewResDto;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.mapper.ProblemMapper;
import com.beacon.codeservice.problem.mapper.ProblemSolutionMapper;
import com.beacon.codeservice.problem.service.ProblemService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.net.Authenticator;
import java.util.List;

@RestController
@RequestMapping("/problem")
@RequiredArgsConstructor
public class ProblemController {
    private final ProblemService problemService;
    private final ProblemMapper problemMapper;
    private final ProblemSolutionMapper problemSolutionMapper;
    @Value("${build.version:1.0.0}")
    private String buildVersion;
    @Value("${app.secur_key}")
    String secretKey;

    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> problemCreate(@RequestBody @Valid ProblemReqDto problemReqDto){
        ProblemResDto res = problemService.createService(problemReqDto);
        if(res==null||res.problemId()==null) return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("problem is Not created sucessfully");
        return ResponseEntity.status(HttpStatus.CREATED).body("problem creation is sucessfull");
    }

    @GetMapping(value = "/all",version = "1.0")
    public ResponseEntity<?> problemGetAll(
                                     @RequestParam(required = false) Long problemId,
                                     @RequestParam(required = false) String title,
                                     @RequestParam(required = false) String description,
                                     @RequestParam(required = false) String difficulty,
                                     @RequestParam(required = false) String topic,
                                     @RequestParam(defaultValue = "0",required = false) int pageNo,
                                     @RequestParam(defaultValue = "10",required = false) int pageSize,
                                     @RequestParam(defaultValue = "desc") String sortdir,
                                     @RequestParam(defaultValue = "createdAt") String sortBy

    ){
        Page<AllProblemForDashboardView> ans = problemService.getAllProblem(problemId,title,description,
                difficulty,topic,pageNo,pageSize,sortBy,sortdir);
        if(ans.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        return ResponseEntity.status(HttpStatus.OK).body(ans);
    }

    //admin
    @GetMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> problemGet(@PathVariable @Min(0) @Max(100) @NotNull(message = "problem id never be null")  Long problemId){
        ProblemResDto problem = problemService.getProblemById(problemId);
        if(problem.title()==null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        return ResponseEntity.status(HttpStatus.OK).body(problem);
    }
    //User CodeSpace
    @GetMapping(value = "/codespace/{problemId}",version = "1.0")
    public ResponseEntity<?> problemInfo(@PathVariable @Min(0) @Max(1000) @NotNull(message = "problem id never be null")  Long problemId,@RequestParam("lang") String lang){
        return ResponseEntity.status(HttpStatus.OK).body(problemService.getProblemForCodespaceView(problemId,lang));
    }

    @PutMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> problemUpdate(@PathVariable @Min(0) @Max(1000) @NotNull(message = "problem id never be null") Long problemId,
                                           @Valid @RequestBody ProblemReqDto problemReqDto){
        boolean problem =  problemService.problemIsUpdated(problemId,problemReqDto);
        if(problem) return ResponseEntity.status(HttpStatus.OK).body("problem is updated");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem is Not able to Update");
    }

    @DeleteMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> problemDelete(@PathVariable @Min(0) @Max(1000) @NotNull(message = "problem id never be null")
                                               Long problemId){
        boolean problem =  problemService.problemIsDeleted(problemId);
        if(problem) return ResponseEntity.status(HttpStatus.OK).body("problem is deleted");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("problem is Not able to deleted");
    }
    @GetMapping(value = "/checkProperties")
    public ResponseEntity<?> check(){
        return ResponseEntity.status(HttpStatus.OK).body(buildVersion);
    }

    //Internal
        @GetMapping("/probleminfo")
    public ResponseEntity<?> User_based_problemInfo(@RequestParam String User_email,@RequestParam List<Long> problemIds){
        return ResponseEntity.status(HttpStatus.OK).body(problemService.getProblemInfo(problemIds,User_email));
    }

    //Internal
    @GetMapping("/ai-flow-probleminfo")
    public ResponseEntity<?> ai_based_problem_Info(@RequestParam Long problemIds){
        return ResponseEntity.status(HttpStatus.OK).body(problemService.getProblemViewForAiFlow(problemIds));
    }

    @PostMapping("/wakeup")
    public ResponseEntity<String> runTask(@RequestHeader("X-API-KEY") String incomingKey) {
        if (!secretKey.equals(incomingKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Secret Token");
        }
        // Execute your heavy cron logic here securely
        return ResponseEntity.ok("Cron execution successful");
    }
}
