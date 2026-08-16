package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.problem.dto.ProblemDto;
import com.beacon.codeservice.problem.service.ProblemService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class iProblemService implements ProblemService {

    @Override
    public boolean createService(ProblemDto problemDto) {
        return false;
    }

    @Override
    public List<ProblemDto> getAllProblem( String title, String description, String topic) {
        return List.of();
    }

    @Override
    public ProblemDto getProblemById(Long problemId) {
        return null;
    }

    @Override
    public boolean problemIsUpdated(Long problemId) {
        return false;
    }

    @Override
    public boolean problemIsDeleted(Long problemId) {
        return false;
    }


}
