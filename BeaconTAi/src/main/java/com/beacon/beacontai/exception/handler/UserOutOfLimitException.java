package com.beacon.beacontai.exception.handler;

public class UserOutOfLimitException extends RuntimeException {
    public UserOutOfLimitException(String message) {
        super(message);
    }
}
