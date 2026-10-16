package com.beacon.beacontai.exception.handler;

import com.beacon.beacontai.exception.dto.GlobalExceptionDto;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<GlobalExceptionDto> problemNotFound(ResourceNotFoundException p, WebRequest webRequest){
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
    @ExceptionHandler(UserOutOfLimitException.class)
    public ResponseEntity<GlobalExceptionDto> userOutOfLimit(UserOutOfLimitException u,WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(new GlobalExceptionDto(
                "/beacon/api/v1",u.getMessage(),HttpStatus.TOO_MANY_REQUESTS,LocalDateTime.now()));
    }
    @ExceptionHandler(AlreadyProblemExist.class)
    public ResponseEntity<GlobalExceptionDto> AlreadyProblemExist(AlreadyProblemExist a, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                a.getMessage(),
                HttpStatus.BAD_REQUEST,
                LocalDateTime.now()));
    }
    //related to validation exception
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String,Object>> handleValidationError(MethodArgumentNotValidException m){
        Map<String, Object> errors = new HashMap<>();
        errors.put("timestamp", LocalDateTime.now());
        errors.put("status", HttpStatus.BAD_REQUEST.value());
        errors.put("errors", m.getBindingResult().getFieldErrors()
                .stream()
                .map(err -> {
                    assert err.getDefaultMessage() != null;
                    return Map.of("field", err.getField(), "message", err.getDefaultMessage());
                })
                .toList());
        return ResponseEntity.badRequest().body(errors);
    }
    //related to validation exception
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolation(ConstraintViolationException ex) {
        Map<String, Object> errors = new HashMap<>();
        errors.put("timestamp", LocalDateTime.now());
        errors.put("status", HttpStatus.BAD_REQUEST.value());
        errors.put("errors", ex.getConstraintViolations()
                .stream()
                .map(v -> Map.of("field", v.getPropertyPath().toString(), "message", v.getMessage()))
                .toList());
        return ResponseEntity.badRequest().body(errors);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<GlobalExceptionDto> exception(Exception p, WebRequest webRequest){
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GlobalExceptionDto(webRequest.getContextPath(),
                p.getMessage(),
                HttpStatus.INTERNAL_SERVER_ERROR,
                LocalDateTime.now()));
    }
}
