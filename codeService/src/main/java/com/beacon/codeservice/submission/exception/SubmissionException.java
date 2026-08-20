package com.beacon.codeservice.submission.exception;

import com.beacon.codeservice.exception.dto.ErrorResPonseDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.LocalDateTime;

@ControllerAdvice
public class SubmissionException {

    @ExceptionHandler(LanguageNotFoundException.class)
    public ResponseEntity<?> languageNotFoundExceptionHandler(LanguageNotFoundException l){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).
                body(new ErrorResPonseDto(HttpStatus.BAD_REQUEST,l.getMessage(), LocalDateTime.now()));
    }
}
