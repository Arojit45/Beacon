package com.beacon.codeservice.problem.service;

import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;

import java.util.List;


public interface ProblemService {
    public ProblemResDto createService(ProblemReqDto problemReqDto);
    public List<ProblemReqDto> getAllProblem(String title, String description, String topic);
    public ProblemReqDto getProblemById(Long problemId);
    public boolean problemIsUpdated(Long problemId);
    public boolean problemIsDeleted(Long problemId);
}
