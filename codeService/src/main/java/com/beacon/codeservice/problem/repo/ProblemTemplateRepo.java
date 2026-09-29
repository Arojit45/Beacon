package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProblemTemplateRepo extends JpaRepository<ProblemTemplate,Long> {
    List<ProblemTemplate> findAllByProblemId(Long problemId);
    @Query("SELECT p FROM ProblemTemplate p WHERE p.problem.id=:problemId AND p.lang=:lang")
    ProblemTemplate findProblemTemplateByProblemIdAndLanguage(@Param("problemId") Long problemId,
                                                              @Param("lang")Language lang);

}
