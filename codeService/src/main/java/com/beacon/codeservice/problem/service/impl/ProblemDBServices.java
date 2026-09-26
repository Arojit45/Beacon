package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProblemDBServices {
    private final ProblemRepo problemRepo;
    @Transactional
    public Problem save(Problem problem){
        return problemRepo.save(problem);
    }
    @Transactional
    public Problem updateProblem(List<ProblemSolution> problemSolutions,Long problemId){
        return problemRepo.updateProblem(problemSolutions,problemId);
    }

}
