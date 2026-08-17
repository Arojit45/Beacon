package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.exception.handler.AlreadyProblemExist;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.mapper.ProblemMapper;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.problem.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class iProblemService implements ProblemService {
    private final ProblemRepo problemRepo;
    private final ProblemMapper problemMapper;

    @Override
    public ProblemResDto createService(ProblemReqDto problemReqDto) {
        Problem problem = problemRepo.findByTitle(problemReqDto.title());
        if(problem.getId()!=null) throw new AlreadyProblemExist("These title already exist");
        Problem problem1 = problemMapper.DtoToEntityMapper(problemReqDto);
        return problemMapper.EntityToDtoMapper(problemRepo.save(problem1));
    }

    @Override
    public List<ProblemReqDto> getAllProblem(String title, String description, String topic) {
        return List.of();
    }

    @Override
    public ProblemReqDto getProblemById(Long problemId) {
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
