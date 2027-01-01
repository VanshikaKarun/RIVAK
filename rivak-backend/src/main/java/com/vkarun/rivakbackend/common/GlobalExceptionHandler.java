package com.vkarun.rivakbackend.common;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<Map<String, String>> unreadable(HttpMessageNotReadableException e) {
        log.info("Unreadable request body: {}", e.getClass().getSimpleName());
        return ResponseEntity.badRequest().body(Map.of("message", "The request was not valid. Check the values and try again."));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Map<String, String>> tooLarge(MaxUploadSizeExceededException e) {
        return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE).body(Map.of("message", "That file is too large."));
    }

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Map<String, String>> api(ApiException e) {
        log.info("Refused: {} {}", e.getStatus().value(), e.getMessage());
        String message = e.getStatus().is5xxServerError() ? withReference(e.getMessage()) : e.getMessage();
        return ResponseEntity.status(e.getStatus()).body(Map.of("message", message));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> invalid(MethodArgumentNotValidException e) {
        String msg = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(f -> f.getDefaultMessage())
                .orElse("Invalid request.");
        log.info("Invalid input: {}", msg);
        return ResponseEntity.badRequest().body(Map.of("message", msg));
    }

    /** Anything unexpected: log the details here, tell the client nothing internal. */
    @ExceptionHandler(Exception.class)
    ResponseEntity<Map<String, String>> unexpected(Exception e) throws Exception {
        if (e instanceof org.springframework.security.access.AccessDeniedException
                || e instanceof org.springframework.security.core.AuthenticationException
                || e instanceof org.springframework.web.ErrorResponse) {
            throw e; // let Spring and Spring Security produce their normal 401/403/404/405 responses
        }
        log.error("Unhandled error", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", withReference("Something went wrong. Please try again.")));
    }

    /** The id to search the logs for, shown to whoever hit the error. */
    private static String withReference(String message) {
        String id = MDC.get(RequestLogFilter.REQUEST_ID);
        return id == null ? message : message + " (ref: " + id + ")";
    }
}
