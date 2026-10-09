package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.exception.handler.AlreadyProblemExist;
import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.problem.Enum.Difficulty;
import com.beacon.codeservice.problem.dto.*;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import com.beacon.codeservice.problem.mapper.ProblemMapper;
import com.beacon.codeservice.problem.mapper.ProblemSolutionMapper;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.problem.service.ProblemService;
import com.beacon.codeservice.problem.utils.ProblemSearchFilter;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import com.beacon.codeservice.testCase.dto.TestCaseResDto;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.beacon.codeservice.testCase.mapper.TestCaseMapper;
import com.beacon.codeservice.testCase.repo.TestCaseRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class iProblemService implements ProblemService {
    private final ProblemRepo problemRepo;
    private final ProblemMapper problemMapper;
    private final ProblemDBServices problemDBServices;
    private final ProblemSolutionDBService problemSolutionDBService;
    private final ProblemSolutionMapper problemSolutionMapper;
    private final TestCaseRepo testCaseRepo;
    private final TestCaseMapper testCaseMapper;
    private final SubmissionRepo submissionRepo;

    @Override
    public ProblemResDto createService(ProblemReqDto problemReqDto) {
        Problem problem = problemRepo.findByTitle(problemReqDto.title());
        if(problem!=null) throw new AlreadyProblemExist("These title already exist");
        if(problemReqDto.problemTemplates()==null||problemReqDto.problemSolutionlist()==null) throw new
                NullPointerException("ProblemTemplate or ProblemSolution Never be Null");
        Problem savedproblem = problemDBServices.save(problemMapper.DtoToEntityMapper(problemReqDto));
        //Now save ProblemSolution
        List<ProblemSolution> problemSolutionDtos = problemReqDto.problemSolutionlist()
                .stream().map(res->{
                    return new ProblemSolutionMapper().DtoToEntityMapper(res,savedproblem);
                }).toList();
        List<ProblemTemplate> problemTemplateList = problemReqDto.problemTemplates().stream().map(
                res->{
                    return new ProblemSolutionMapper().dtoToTemplateEntity(res,savedproblem);
                }).toList();
        List<ProblemSolution> problemSolutionList = problemSolutionDBService.saveAll(problemSolutionDtos);
        List<ProblemTemplate> problemTemplates = problemDBServices.saveAllTemplate(problemTemplateList);
        Problem problem1 = problemRepo.findById(savedproblem.getId()).orElseThrow();
        return problemMapper.EntityToDtoMapper(problem1);
    }

    @Override
    public Page<AllProblemForDashboardView> getAllProblem(Long problemId,
                                                          String title,
                                                          String description,
                                                          String difficulty,
                                                          String topic,
                                                          int pageNo,
                                                          int pageSize,
                                                          String sortBy,
                                                          String sortDir) {
        Sort sort = (Objects.equals(sortDir, "asc"))? Sort.by(sortBy).ascending():Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo,pageSize,sort);
        System.out.println(title+difficulty+topic);
        Page<Problem> problemsList = problemRepo.findAll(ProblemSearchFilter.filter(problemId,title,description,difficulty,topic),pageable);
        return problemsList.map(problemMapper::EntityToDashboardDtoMapper);
    }

    @Override
    public ProblemResDto getProblemById(Long problemId) {
        Problem problem = problemRepo.findById(problemId)
                .orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        return problemMapper.EntityToDtoMapper(problem);
    }

    @Override
    public boolean problemIsUpdated(Long problemId,ProblemReqDto problemReqDto) {
        problemDBServices.updateProblem(problemReqDto,problemId);
        if(problemReqDto.problemSolutionlist()!=null){
            problemSolutionDBService.updateProblemSolutionList(problemReqDto.problemSolutionlist(),problemId);
        }
        if(problemReqDto.problemTemplates()!=null){
            problemDBServices.updateProblemTemplateList(problemReqDto.problemTemplates(),problemId);
        }
        return true;
    }

    @Transactional
    @Override
    public boolean problemIsDeleted(Long problemId) {
        problemRepo.deleteById(problemId);
        return true;
    }

    @Override
    public ProblemCodeSpaceViewResDto getProblemForCodespaceView(Long problemId, String lang) {
        Problem problem = problemRepo.findById(problemId)
                .orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        List<TestCase> testCases = testCaseRepo.findAllTestCaseByTestVisibility(problemId, TestCaseVisibility.EXAMPLE);
        List<TestCaseResDto> ans = testCases.stream().map(testCaseMapper::mapTestEntityToTestCaseResDto).toList();
        return problemMapper.EntityToCodeSpaceView(problemMapper.EntityToDtoMapper(problem),problem.getCompanies(),lang,ans);
    }
    //N+1 at the database level Problem present
    @Override
    public Map<Long,InternalProblemInfoDto> getProblemInfo(List<Long> problemId, String email) {
        Map<Long,InternalProblemInfoDto> result = new HashMap<>();
        List<Problem> problems = problemRepo.findAllProblemIds(problemId);
        for(Problem problem:problems){
            String status = "Unsolved";
            LocalDateTime submittedAt = null;
            Submission lastest = submissionRepo.findSubmissionByProblemId(problem.getId(),email);
            if(lastest!=null){
                if(lastest.getStatus()==SubmissionStatus.ACCEPTED) status="Accepted";
                else status = "Attempted";
                submittedAt = lastest.getSubmittedAt();
            }
            result.put(problem.getId(),new InternalProblemInfoDto(
                    problem.getTitle(),
                    problem.getTopic(),
                    problem.getDifficulty(),status,submittedAt));
        }
        return result;
    }

    @Override
    public InternalBeaconAiFlowProblemViewDto getProblemViewForAiFlow(Long problemId) {
        Problem problem = problemRepo.findById(problemId)
                .orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        return new InternalBeaconAiFlowProblemViewDto(problem.getId()
                ,problem.getTitle()
                ,problem.getDescription()
                ,problem.getTopic()
                ,problem.getDifficulty()
                ,problem.getConstraints()
        );
    }


    private int AcceptanceRate(){
        //Need to connect with the submission and calculate how many submision done with these problem and then how many sucescc
        //then we can send the AcceptenceRate
        return -1;
    }


}
