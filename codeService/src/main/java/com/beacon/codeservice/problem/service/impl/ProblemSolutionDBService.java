package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.repo.ProblemSolutionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProblemSolutionDBService {
    private final ProblemSolutionRepo problemSolutionRepo;
    @Transactional
    public List<ProblemSolution> saveAll(List<ProblemSolution> problemSolutions){
        return problemSolutionRepo.saveAll(problemSolutions);
    }
}
