package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.ProblemSolution;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemSolutionRepo extends JpaRepository<ProblemSolution,Long> {
}
