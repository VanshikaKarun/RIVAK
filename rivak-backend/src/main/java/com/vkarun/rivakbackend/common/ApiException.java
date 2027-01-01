package com.vkarun.rivakbackend.common;

import org.springframework.http.HttpStatus;

/** A failure with a status and a message that is safe to show to the client. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
