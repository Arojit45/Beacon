package com.beacon.codeservice.submission.service.impl;

import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.LanguageSupport;
import com.beacon.codeservice.submission.exception.LanguageNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ValidationService {
    public boolean isValid(Long problemId,String language){
        boolean isLanguageValid = false;
        if(language.equalsIgnoreCase(String.valueOf(LanguageSupport.CPP))||
                language.equalsIgnoreCase(String.valueOf(LanguageSupport.JAVA))||
                language.equalsIgnoreCase(String.valueOf(LanguageSupport.JAVASCRIPT))||
        language.equalsIgnoreCase(String.valueOf(LanguageSupport.PYTHON))){
            isLanguageValid = true;
        }
        if(!isLanguageValid) throw new LanguageNotFoundException("Language Not Found");
        return true;
    }
}
