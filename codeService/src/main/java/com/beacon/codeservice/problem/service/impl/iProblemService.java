package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.exception.handler.AlreadyProblemExist;
import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.mapper.ProblemMapper;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.problem.service.ProblemService;
import com.beacon.codeservice.problem.utils.ProblemSearchFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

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
    public Page<ProblemResDto> getAllProblem(Long problemId,String title, String description, String topic,int pageNo,int pageSize,String sortBy,String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(sortDir)? Sort.by(sortBy).ascending():Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo,pageSize,sort);
        Page<Problem> problemsList = problemRepo.findAll(ProblemSearchFilter.filter(problemId,title,description,topic),pageable);
        return problemsList.map(problemMapper::EntityToDtoMapper);
    }

    @Override
    public ProblemResDto getProblemById(Long problemId) {
        Problem problem = problemRepo.findById(problemId)
                .orElseThrow(()->new ProblemNotFoundException("Problem Not Found"));
        return problemMapper.EntityToDtoMapper(problem);
    }

    @Transactional
    @Override
    public boolean problemIsUpdated(Long problemId,ProblemReqDto problemReqDto) {
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ProblemNotFoundException("Problem Not Found"));
        if(problem.getTitle()!=null){
            Problem problem1 = problemRepo.findByTitle(problemReqDto.title());
            if(problem1.getId()!=null) throw new AlreadyProblemExist("Problem Exist With These Title");
        }
        problem.setTitle(problemReqDto.title());
        problem.setDescription(problemReqDto.description());
        problem.setTopic(problemReqDto.topic());
        problem.setConstraints(problemReqDto.constrain());
        problem.setMemoryLimit(problemReqDto.memoryLimit());
        problem.setTimeLimit(problemReqDto.timeLimit());
        return true;
    }

    @Transactional
    @Override
    public boolean problemIsDeleted(Long problemId) {
        return  problemRepo.deleteProblemById(problemId);
    }

    private int AcceptanceRate(){
        //Need to connect with the submission and calculate how many submision done with these problem and then how many sucescc
        //then we can send the AcceptenceRate
        return -1;
    }


}
