package com.beacon.codeservice.problem.mapper;

import com.beacon.codeservice.problem.Enum.Language;
import com.beacon.codeservice.problem.dto.ProblemReqDto;
import com.beacon.codeservice.problem.dto.ProblemResDto;
import com.beacon.codeservice.problem.dto.ProblemSolutionDto;
import com.beacon.codeservice.problem.dto.ProblemTemplateDto;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.entity.ProblemSolution;
import com.beacon.codeservice.problem.entity.ProblemTemplate;
import com.beacon.codeservice.submission.exception.LanguageNotFoundException;
import org.springframework.stereotype.Component;

@Component
public class ProblemSolutionMapper {
    public ProblemSolution DtoToEntityMapper(ProblemSolutionDto problemSolutionDto,Problem saveProblem){
        ProblemSolution problemSolution = new ProblemSolution();
        problemSolution.setProblem(saveProblem);
        problemSolution.setLanguage(findLanguage(problemSolutionDto.language()));
        problemSolution.setSourceCode(problemSolutionDto.correctCode());
        problemSolution.setSolutionSignature(problemSolutionDto.solutionSignature());
        return problemSolution;
    }
    public Language findLanguage(String lang){
        if(lang.equals("C")) return Language.C;
        else if(lang.equals("JAVA")) return Language.JAVA;
        else if(lang.equals("CPP")) return Language.CPP;
        else if(lang.equals("PYTHON")) return Language.PYTHON;
        else if(lang.equals("JAVASCRIPT")) return Language.JAVASCRIPT;
        else throw new LanguageNotFoundException("Language: "+lang +" Not Found");
    }
    public ProblemSolutionDto EntityToDtoMapper(ProblemSolution problemSolution){
        return new ProblemSolutionDto(
                problemSolution.getLanguage().toString(),
                problemSolution.getSourceCode(),
                problemSolution.getSolutionSignature());
    }

    public ProblemTemplateDto templateToDtoMapper(ProblemTemplate problemTemplate){
        return new ProblemTemplateDto(
                problemTemplate.getLang().toString(),
                problemTemplate.getTemplate()
        );
    }
    public ProblemTemplate dtoToTemplateEntity(ProblemTemplateDto problemTemplateDto,Problem problem){
        ProblemTemplate problemTemplate = new ProblemTemplate();
        problemTemplate.setProblem(problem);
        problemTemplate.setLang(findLanguage(problemTemplateDto.language()));
        problemTemplate.setTemplate(problemTemplateDto.template());
        return problemTemplate;
    }
}
