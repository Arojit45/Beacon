package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProblemRepo extends JpaRepository<Problem,Long>, JpaSpecificationExecutor<Problem> {
    Problem findByTitle(String title);
    @Query("SELECT SIZE(p.testCases) FROM Problem p WHERE p.id=:problemId")
    int countProblemsHaveTestcases(@Param("problemId") Long problemId);

    @Modifying(clearAutomatically = true,flushAutomatically = true)
    @Query("UPDATE Problem p SET p.problemSolutions= :problemSolution WHERE p.id=:id")
    int updateProblem(@Param("problemSolution") List<ProblemSolution> solutions,
                      @Param("id") Long id);

    @Query("SELECT p FROM Problem p WHERE p.id IN :problemIds")
    List<Problem> findAllProblemIds(
            @Param("problemIds") List<Long> problemIds
    );
}
