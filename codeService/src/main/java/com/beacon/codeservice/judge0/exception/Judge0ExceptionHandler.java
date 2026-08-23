package com.beacon.codeservice.judge0.exception;

import com.beacon.codeservice.exception.dto.ErrorResPonseDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.LocalDateTime;

@ControllerAdvice
public class Judge0ExceptionHandler {
    @ExceptionHandler(ExecutionException.class)
    public ResponseEntity<ErrorResPonseDto> executionError(ExecutionException e){
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResPonseDto(HttpStatus.INTERNAL_SERVER_ERROR,
                e.getMessage(), LocalDateTime.now()));
    }
}
