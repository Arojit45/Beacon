package com.beacon.codeservice.problem.service.impl;

import com.beacon.codeservice.exception.handler.AlreadyProblemExist;
import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemSolutionDto;
import com.beacon.codeservice.problem.dto.ProblemTemplateDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import com.beacon.codeservice.problem.mapper.ProblemSolutionMapper;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.problem.repo.ProblemTemplateRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProblemDBServices {
    private final ProblemRepo problemRepo;
    private final ProblemTemplateRepo problemTemplateRepo;
    private final ProblemSolutionMapper problemSolutionMapper;
    @Transactional
    public Problem save(Problem problem){
        return problemRepo.save(problem);
    }

    @Transactional
    public List<ProblemTemplate> saveAllTemplate(List<ProblemTemplate> problemTemplates){
        return problemTemplateRepo.saveAll(problemTemplates);
    }

    @Transactional
    public void updateProblem(ProblemReqDto problemReqDto,Long problemId){
        Problem problem = problemRepo.findById(problemId).orElseThrow(()->new ResourceNotFoundException("Problem Not Found"));
        if(problem.getTitle()!=null){
            Problem problem1 = problemRepo.findByTitle(problemReqDto.title());
            if(problem1!=null && !Objects.equals(problem1.getId(),
                    problem.getId()) && problem1.getTitle().
                    equalsIgnoreCase(problem.getTitle()))
                throw new AlreadyProblemExist("Problem Exist With This Title");
        }
        problem.setTitle(problemReqDto.title());
        problem.setDescription(problemReqDto.description());
        problem.setTopic(problemReqDto.topic());
        problem.setDifficulty(problemReqDto.difficulty());
        problem.setConstraints(problemReqDto.constrain());
        problem.setMemoryLimit(problemReqDto.memoryLimit());
        problem.setTimeLimit(problemReqDto.timeLimit()
        );
    }

    @Transactional
    public void updateProblemTemplateList(List<ProblemTemplateDto> problemTemplateDtos, Long problemId){
        List<ProblemTemplate> problemTemplates = problemTemplateRepo.findAllByProblemId(problemId);
        Map<Language,ProblemTemplate> currentSolution = problemTemplates.stream().collect(
                Collectors.toMap(ProblemTemplate::getLang, Function.identity()));
        for(ProblemTemplateDto dto:problemTemplateDtos){
            Language language = problemSolutionMapper.findLanguage(dto.language());
            ProblemTemplate template = currentSolution.get(language);
            if (template == null) throw new ResourceNotFoundException(
                    "ProblemTemplate not found for language: " + language);
            template.setTemplate(dto.template());
        }
    }

}
