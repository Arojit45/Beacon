package com.beacon.codeservice.problem.service;

import com.beacon.codeservice.problem.dto.AllProblemForDashboardView;
import com.beacon.codeservice.problem.dto.ProblemCodeSpaceViewResDto;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import org.springframework.data.domain.Page;

import java.util.List;


public interface ProblemService {
    public ProblemResDto createService(ProblemReqDto problemReqDto);
    public Page<AllProblemForDashboardView> getAllProblem(Long problemId, String title,String description, String difficulty, String topic, int pageNo, int pageSize, String sortBy, String sortDir);
    public ProblemResDto getProblemById(Long problemId);
    public boolean problemIsUpdated(Long problemId,ProblemReqDto problemReqDto);
    public boolean problemIsDeleted(Long problemId);
    public ProblemCodeSpaceViewResDto getProblemForCodespaceView(Long problemId,String lang);
}
