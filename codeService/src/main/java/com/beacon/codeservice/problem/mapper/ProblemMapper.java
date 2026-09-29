package com.beacon.codeservice.problem.mapper;

import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.dto.ProblemSolutionDto;
import com.beacon.codeservice.problem.dto.ProblemTemplateDto;
import com.beacon.codeservice.problem.entity.Problem;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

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
}
