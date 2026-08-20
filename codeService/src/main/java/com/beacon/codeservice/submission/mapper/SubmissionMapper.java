package com.beacon.codeservice.submission.mapper;

import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import com.beacon.codeservice.submission.entity.Submission;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class SubmissionMapper {
    private final ProblemRepo problemRepo;
    public Submission mapToSubmissionEntity(SubmissionReqDto submissionReqDto,Long userId,Problem problem){
        Submission submission = new Submission();
        submission.setUser(userId);
        submission.setLang(submissionReqDto.language());
        submission.setProblem(problem);
        submission.setStatus(SubmissionStatus.PENDING);
        submission.setMemoryUsed(problem.getMemoryLimit());
        submission.setExecutionTime(problem.getTimeLimit());
        submission.setSourceCode(submissionReqDto.sourceCode());
        submission.setSubmittedAt(LocalDateTime.now());
        return submission;
    }
}
