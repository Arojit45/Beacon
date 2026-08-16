package com.beacon.codeservice.problem.repo;

import com.beacon.codeservice.problem.entity.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProblemRepo extends JpaRepository<Problem,Long> {

}
