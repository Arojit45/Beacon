package com.beacon.codeservice.problem.service;

import com.beacon.codeservice.problem.dto.ProblemDto;

import java.util.List;


public interface ProblemService {
    public boolean createService(ProblemDto problemDto);
    public List<ProblemDto> getService(Long problemId, String title, String description, String topic);
}
