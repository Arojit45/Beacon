package com.beacon.codeservice.submission.util;

import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import com.beacon.codeservice.problem.mapper.ProblemSolutionMapper;
import com.beacon.codeservice.problem.repo.ProblemTemplateRepo;
import com.beacon.codeservice.submission.dto.RunReqDto;
import com.beacon.codeservice.submission.dto.SubmissionReqDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CodeFormatting {
    private final ProblemTemplateRepo problemTemplateRepo;
    private final ProblemSolutionMapper problemSolutionMapper;


    public SubmissionReqDto SubmissionSourceCodeFormat(Problem problem, SubmissionReqDto submissionReqDto){
        String User_sourceCode = submissionReqDto.sourceCode();
        ProblemTemplate problemSourceCodeTemplate = problemTemplateRepo.findProblemTemplateByProblemIdAndLanguage(problem.getId(),
                problemSolutionMapper.findLanguage(submissionReqDto.language()));
        String UpdatedSourceCode = problemSourceCodeTemplate.getTemplate()
                .replace("{{USER_SOURCE_CODE}}",User_sourceCode);
        return new SubmissionReqDto(submissionReqDto.ProblemId(),submissionReqDto.language(),UpdatedSourceCode);
    }

    public RunReqDto RunSourceCodeFormat(Problem problem, RunReqDto run){
        String User_sourceCode = run.sourceCode();
        ProblemTemplate problemSourceCodeTemplate = problemTemplateRepo.findProblemTemplateByProblemIdAndLanguage(problem.getId(),
                problemSolutionMapper.findLanguage(run.language()));
        String UpdatedSourceCode = problemSourceCodeTemplate.getTemplate()
                .replace("{{USER_SOURCE_CODE}}",User_sourceCode);
        return new RunReqDto(run.ProblemId(),
                run.language(),
                UpdatedSourceCode,
                run.testCases()
        );
    }
}
