package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.dto.ProblemSolutionDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.mapper.ProblemSolutionMapper;
import com.beacon.codeservice.problem.repo.ProblemSolutionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProblemSolutionDBService {
    private final ProblemSolutionRepo problemSolutionRepo;
    private final ProblemSolutionMapper problemSolutionMapper;
    @Transactional
    public List<ProblemSolution> saveAll(List<ProblemSolution> problemSolutions){
        return problemSolutionRepo.saveAll(problemSolutions);
    }
    @Transactional
    public void updateProblemSolutionList(List<ProblemSolutionDto> dtos, Long problemId){
        List<ProblemSolution> problemSolutions = problemSolutionRepo.findAllByProblemId(problemId);
        Map<Language, ProblemSolution> existingSolutions =
                problemSolutions.stream()
                        .collect(Collectors.toMap(
                                ProblemSolution::getLanguage,
                                Function.identity()));
        for (ProblemSolutionDto dto : dtos) {
            Language language = problemSolutionMapper.findLanguage(dto.language());
            ProblemSolution solution =
                    existingSolutions.get(language);
            if (solution == null) throw new ResourceNotFoundException(
                    "ProblemSolution not found for language: " + language);
            solution.setSourceCode(dto.correctCode());
            solution.setSolutionSignature(dto.solutionSignature());
        }
    }
}
