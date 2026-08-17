package com.beacon.codeservice.problem.service;

import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;

import java.util.List;


public interface ProblemService {
    public ProblemResDto createService(ProblemReqDto problemReqDto);
    public List<ProblemResDto> getAllProblem(Long problemId,String title, String description, String topic);
    public ProblemResDto getProblemById(Long problemId);
    public boolean problemIsUpdated(Long problemId,ProblemReqDto problemReqDto);
    public boolean problemIsDeleted(Long problemId);
}
