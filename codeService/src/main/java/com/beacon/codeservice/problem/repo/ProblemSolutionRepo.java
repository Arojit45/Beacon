package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.ProblemSolution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProblemSolutionRepo extends JpaRepository<ProblemSolution,Long> {
    ProblemSolution findProblemSolutionByProblem_Id(Long problemId);
    List<ProblemSolution> findAllByProblemId(Long problemId);
}
