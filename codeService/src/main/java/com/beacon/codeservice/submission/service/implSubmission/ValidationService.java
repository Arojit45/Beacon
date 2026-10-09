package com.beacon.codeservice.submission.service.implSubmission;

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
                language.equalsIgnoreCase(String.valueOf(LanguageSupport.C))||
        language.equalsIgnoreCase(String.valueOf(LanguageSupport.PYTHON))){
            isLanguageValid = true;
        }
        if(!isLanguageValid) throw new LanguageNotFoundException("Language Not Found");
        return true;
    }
}
