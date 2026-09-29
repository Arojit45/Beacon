package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

@Component
public class RunTestMapper {
    public RunResultResDto runResultResDto(Submission submission, List<JudgeSubmissionsResDto> judgeSubmissionsResDtos, DecisionResultDto dto){
        Integer executionTime = judgeSubmissionsResDtos.stream().map(JudgeSubmissionsResDto::getExecution_time).max(Integer::compare).orElseThrow();
        SubmissionStatus status;
        if(!dto.status().equals(SubmissionTestResult_Status.ACCEPTED)) status=SubmissionStatus.REJECTED;
        else status=SubmissionStatus.ACCEPTED;
        List<RunResultCaseDto> runResultCaseDtos = judgeSubmissionsResDtos.stream().map(this::runResultCaseDto).toList();
        return new RunResultResDto(status,submission.getSourceCode(),submission.getLang(),executionTime,runResultCaseDtos);
    }

    private RunResultCaseDto runResultCaseDto(JudgeSubmissionsResDto judgeSubmissionsResDto){
        return new RunResultCaseDto(
                judgeSubmissionsResDto.getTestcase(),
                judgeSubmissionsResDto.getExpected_output());
    }

    public RunReqDto getCorrectProblemSolution(List<ProblemSolution> problemSolutionList,RunReqDto runReqDto){
        AtomicReference<String> correctCode= new AtomicReference<>("");
         problemSolutionList.forEach(res->{
             //ONLY FIVE LANGUAGE I ADD FOR V1 BEACON
            if(res.getLanguage().equals(Language.JAVA) && runReqDto.language().equals("JAVA")) {
                correctCode.set(res.getSourceCode());
            } else if (res.getLanguage().equals(Language.C) && runReqDto.language().equals("C")) {
                correctCode.set(res.getSourceCode());
            } else if (res.getLanguage().equals(Language.JAVASCRIPT) && runReqDto.language().equals("JAVASCRIPT")) {
                correctCode.set(res.getSourceCode());
            } else if (res.getLanguage().equals(Language.PYTHON) && runReqDto.language().equals("PYTHON")) {
                correctCode.set(res.getSourceCode());
            } else if (res.getLanguage().equals(Language.CPP) && runReqDto.language().equals("CPP")) {
                correctCode.set(res.getSourceCode());
            }
         });
         return new RunReqDto(runReqDto.ProblemId(),
                 runReqDto.language(),
                 correctCode.get(),runReqDto.testCases());
    }

}
