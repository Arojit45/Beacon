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
    public List<ProblemDto> getService(Long problemId, String title, String description, String topic) {
        return List.of();
    }


}
