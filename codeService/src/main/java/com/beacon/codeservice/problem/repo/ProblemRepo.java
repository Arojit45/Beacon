package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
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

}
