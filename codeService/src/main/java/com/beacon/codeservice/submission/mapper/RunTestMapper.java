package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.judge0.dto.JudgeSubmissionsResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.submission.dto.*;
import com.beacon.codeservice.submission.entity.Submission;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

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

}
