package com.beacon.beacongateway.security.Exception;

import com.beacon.beacongateway.security.utils.JwtAuthenticationManger;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.LocalDateTime;

@ControllerAdvice
public class SecurityException {
    private ErrorResPonseDto errorResPonseDto;
    @ExceptionHandler(JwtAuthenticationException.class)
    public ResponseEntity<?> JwtAuthenticationException(String message){
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResPonseDto(HttpStatus.UNAUTHORIZED,
                        message,LocalDateTime.now()));
    }
}
