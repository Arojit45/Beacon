package com.beacon.codeservice.problem.mapper;

import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.dto.ProblemSolutionDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import org.springframework.stereotype.Component;

@Component
public class ProblemSolutionMapper {
    public ProblemSolution DtoToEntityMapper(ProblemSolutionDto problemSolutionDto,Problem saveProblem){
        ProblemSolution problemSolution = new ProblemSolution();
        problemSolution.setProblem(saveProblem);
        problemSolution.setLanguage(findLanguage(problemSolutionDto.language()));
        problemSolution.setSourceCode(problemSolutionDto.correctCode());
        return problemSolution;
    }
    private Language findLanguage(String lang){
        if(lang.equals("C")) return Language.C;
        else if(lang.equals("JAVA")) return Language.JAVA;
        else if(lang.equals("CPP")) return Language.CPP;
        else if(lang.equals("TYPESCRIPT")) return Language.TYPESCRIPT;
        else return Language.JAVASCRIPT;
    }
    public ProblemSolutionDto EntityToDtoMapper(ProblemSolution problemSolution){
        return new ProblemSolutionDto(problemSolution.getLanguage().toString(),
                problemSolution.getSourceCode());
    }
}
