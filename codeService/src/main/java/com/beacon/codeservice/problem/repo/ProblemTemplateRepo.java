package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProblemTemplateRepo extends JpaRepository<ProblemTemplate,Long> {
    List<ProblemTemplate> findAllByProblemId(Long problemId);

}
