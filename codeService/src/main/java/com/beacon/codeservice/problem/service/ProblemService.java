package com.beacon.codeservice.problem.service;

import com.beacon.codeservice.problem.dto.ProblemDto;

import java.util.List;


public interface ProblemService {
    public boolean createService(ProblemDto problemDto);
    public List<ProblemDto> getAllProblem(String title, String description, String topic);
    public ProblemDto getProblemById(Long problemId);
    public boolean problemIsUpdated(Long problemId);
    public boolean problemIsDeleted(Long problemId);
}
