package com.beacon.codeservice.testCase.exception;

import com.beacon.codeservice.exception.dto.ErrorResPonseDto;
import com.beacon.codeservice.exception.dto.GlobalExceptionDto;
import com.beacon.codeservice.exception.handler.ProblemNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;

@ControllerAdvice
public class TestException {
    @ExceptionHandler(TestCaseNotFoundException.class)
    public ResponseEntity<ErrorResPonseDto> TestNotFound(TestCaseNotFoundException t, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResPonseDto(HttpStatus.BAD_REQUEST,
                t.getMessage(),
                LocalDateTime.now())
        );
    }
    @ExceptionHandler(TestCaseNotFoundException.class)
    public ResponseEntity<ErrorResPonseDto> TestCaseVisibilityTypeOutOfBound(TestCaseVisibilityTypeOutOfBound t, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResPonseDto(HttpStatus.BAD_REQUEST,
                t.getMessage(),
                LocalDateTime.now())
        );
    }
}
