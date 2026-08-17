package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProblemRepo extends JpaRepository<Problem,Long> {
    Problem findByTitle(String title);
}
