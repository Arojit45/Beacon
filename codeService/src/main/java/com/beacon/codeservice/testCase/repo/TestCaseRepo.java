package com.beacon.codeservice.testCase.repo;

import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.entity.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TestCaseRepo extends JpaRepository<TestCase,Long> {
    List<TestCase> findAllByProblemId(Long problem_id);
    boolean deleteTestCaseById(Long testCaseId);

    @Query("SELECT COUNT(t) from TestCase t WHERE t.problem.id= :problem AND t.visibility= :testVisibility")
    int testVisibilityCount(@Param("problem") Long problemId,
                                    @Param("testVisibility") TestCaseVisibility testVisibility);
    @Query("SELECT t from TestCase t WHERE t.problem.id= :problem AND t.visibility= :testVisibility")
    List<TestCase> findAllTestCaseByTestVisibility (@Param("problem") Long problemId,
                            @Param("testVisibility") String testVisibility);
}
