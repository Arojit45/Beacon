package com.beacon.codeservice.submission.service.implRuncode;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.judge0.Enum.ExecutionType;
import com.beacon.codeservice.judge0.dto.RunJudgeReqDto;
import com.beacon.codeservice.judge0.dto.RunRequestMeta;
import com.beacon.codeservice.judge0.mapper.RunJudgeOMapper;
import com.beacon.codeservice.judge0.service.IExecutorService;
import com.beacon.codeservice.judge0.service.utils.PairUserAndReference;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.decision.RunDecisionMaker;
import com.beacon.codeservice.submission.dto.RunFinalResponseDto;
import com.beacon.codeservice.submission.dto.RunReqDto;
import com.beacon.codeservice.submission.dto.RunReqTestDto;
import com.beacon.codeservice.submission.mapper.RunTestMapper;
import com.beacon.codeservice.submission.service.IRunCodeService;
import com.beacon.codeservice.submission.service.implSubmission.ValidationService;
import com.beacon.codeservice.submission.util.CodeFormatting;
import com.beacon.codeservice.testCase.mapper.TestCaseMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
public class implRunCodeService implements IRunCodeService {
    private final ValidationService validationService;
    private final ProblemRepo problemRepo;
    private final IExecutorService iExecutorService;
    private final RunTestMapper runTestMapper;
    private final RunJudgeOMapper runJudgeOMapper;
    private final RunDecisionMaker runDecisionMaker;
    private final CodeFormatting codeFormatting;

    private final TestCaseMapper testCaseMapper;
    @Override
    public RunFinalResponseDto runSubmission(String user_email, RunReqDto reqDto) {
        //validation
        validationService.isValid(reqDto.ProblemId(),reqDto.language());
        Problem problem = problemRepo.findById(reqDto.ProblemId()).orElseThrow(()->
                new ResourceNotFoundException("Problem Not Found"));
        //format code
        RunReqDto userReq = codeFormatting.RunSourceCodeFormat(problem,reqDto);
        //collect the Reference Solution
        List<ProblemSolution> problemSolutionList = problem.getProblemSolutions();
        RunReqDto references = runTestMapper.getCorrectProblemSolution(problemSolutionList,reqDto);
        //format reference Request
        RunReqDto referenceReq = codeFormatting.RunSourceCodeFormat(problem,references);
        //This Set need when we Prepare Final Result
        List<String> stdInput = new ArrayList<>();
        userReq.testCases().forEach(res->stdInput.add(res.stdin()));
        List<RunJudgeReqDto> judgeRequests = new ArrayList<>();
        //Track which Req is of User and what one is reference
        List<RunRequestMeta> metadata = new ArrayList<>();
        //Prepare Req
        for(int i = 0;i<userReq.testCases().size();i++){
            RunReqTestDto res = userReq.testCases().get(i);
            //USER
            RunJudgeReqDto UserRunJudgeReqDto = new RunJudgeReqDto();
            UserRunJudgeReqDto.setSource_code(Base64.getEncoder().encodeToString(userReq.sourceCode().getBytes(StandardCharsets.UTF_8)));
            UserRunJudgeReqDto.setStdin(Base64.getEncoder().encodeToString(res.stdin().getBytes(StandardCharsets.UTF_8)));
            UserRunJudgeReqDto.setLanguage_id(runJudgeOMapper.getLangId(userReq.language()));
            UserRunJudgeReqDto.setMemory_limit(problem.getMemoryLimit());
            UserRunJudgeReqDto.setCpu_time_limit(problem.getTimeLimit());
            judgeRequests.add(UserRunJudgeReqDto);
            metadata.add(new RunRequestMeta(i, ExecutionType.USER));
            //REFERENCE
            RunJudgeReqDto reference = new RunJudgeReqDto();
            reference.setSource_code(Base64.getEncoder().encodeToString(referenceReq.sourceCode().getBytes(StandardCharsets.UTF_8)));
            reference.setStdin(Base64.getEncoder().encodeToString(res.stdin().getBytes(StandardCharsets.UTF_8)));
            reference.setLanguage_id(runJudgeOMapper.getLangId(referenceReq.language()));
            reference.setMemory_limit(problem.getMemoryLimit());
            reference.setCpu_time_limit(problem.getTimeLimit());
            judgeRequests.add(reference);
            metadata.add(new RunRequestMeta(i,ExecutionType.REFERENCE));
        }
        Map<Integer, PairUserAndReference> finalResult = iExecutorService.runCode(judgeRequests,metadata);
        System.out.println("Come Back..................");
        RunFinalResponseDto runFinalResponseDto = runDecisionMaker.finalDecision(finalResult,stdInput,userReq.sourceCode());
        return new RunFinalResponseDto(reqDto.sourceCode(),runFinalResponseDto.runFinalResponseTestcasesDtos());
    }

}
