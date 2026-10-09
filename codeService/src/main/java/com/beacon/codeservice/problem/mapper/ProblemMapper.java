package com.beacon.codeservice.problem.mapper;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.dto.*;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ProblemMapper {
    private final ProblemSolutionMapper problemSolutionMapper;
    public Problem DtoToEntityMapper(ProblemReqDto problemReqDto){
        Problem problem1 = new Problem();
        problem1.setTitle(problemReqDto.title());
        problem1.setDescription(problemReqDto.description());
        problem1.setTopic(problemReqDto.topic());
        problem1.setDifficulty(problemReqDto.difficulty());
        problem1.setConstraints(problemReqDto.constrain());
        problem1.setCompanies(problemReqDto.companies());
        problem1.setMemoryLimit(problemReqDto.memoryLimit());
        problem1.setTimeLimit(problemReqDto.timeLimit());
        return problem1;
    }

    public ProblemResDto EntityToDtoMapper(Problem problem){
        List<ProblemSolutionDto> list = problem.getProblemSolutions().stream().map(res->{
            return new ProblemSolutionMapper().EntityToDtoMapper(res);
        }).toList();
        List<ProblemTemplateDto> templat = problem.getProblemTemplates().stream().map(res->{
            return new ProblemSolutionMapper().templateToDtoMapper(res);
        }).toList();
        return new ProblemResDto(problem.getId(),
                problem.getTitle(),
                problem.getDescription(),
                problem.getTopic(),
                problem.getDifficulty(),
                problem.getConstraints(),
                list,
                templat
                );
    }
    public AllProblemForDashboardView EntityToDashboardDtoMapper(Problem problem){
        return new AllProblemForDashboardView(problem.getId(),
                problem.getTitle(),
                problem.getTopic(),
                problem.getDifficulty(),0.1
        );
    }

    public ProblemCodeSpaceViewResDto EntityToCodeSpaceView(ProblemResDto problem,List<String> companies,String language, List<TestCaseResDto> testCaseResDtoList){
        String correctSignature = problem.problemSolution().stream()
                .filter(res -> res.language().equals(language))
                .map(ProblemSolutionDto::solutionSignature)
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Solution signature not found for language: " + language
                ));

        return new ProblemCodeSpaceViewResDto(
                problem.problemId(),
                problem.title(),
                problem.description(),
                problem.topic(),
                problem.difficulty(),
                problem.constrain(),
                companies,
                correctSignature,
                testCaseResDtoList
        );
    }
}
