package com.beacon.codeservice.exception.handler;

import com.beacon.codeservice.exception.dto.GlobalExceptionDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ProblemNotFoundException.class)
    public ResponseEntity<GlobalExceptionDto> problemNotFound(ProblemNotFoundException p, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                p.getMessage(),
                HttpStatus.BAD_REQUEST,
                LocalDateTime.now()));
    }
    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<GlobalExceptionDto> nullPointerException(NullPointerException n, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                n.getMessage(),
                HttpStatus.BAD_REQUEST,
                LocalDateTime.now()));
    }
    @ExceptionHandler(AlreadyProblemExist.class)
    public ResponseEntity<GlobalExceptionDto> AlreadyProblemExist(AlreadyProblemExist a, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                a.getMessage(),
                HttpStatus.BAD_REQUEST,
                LocalDateTime.now()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<GlobalExceptionDto> exception(Exception p, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                p.getMessage(),
                HttpStatus.INTERNAL_SERVER_ERROR,
                LocalDateTime.now()));
    }
}
