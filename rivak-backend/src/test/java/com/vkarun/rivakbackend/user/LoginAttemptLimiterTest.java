package com.vkarun.rivakbackend.user;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.vkarun.rivakbackend.common.ApiException;

class LoginAttemptLimiterTest {

    @Test
    void blocksAfterFiveFailuresAndOnlyThatUser() {
        LoginAttemptLimiter limiter = new LoginAttemptLimiter();
        for (int i = 0; i < 5; i++) {
            assertDoesNotThrow(() -> limiter.check("priya"));
            limiter.failure("priya");
        }
        ApiException e = assertThrows(ApiException.class, () -> limiter.check("priya"));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, e.getStatus());
        assertDoesNotThrow(() -> limiter.check("someone-else"));
    }

    @Test
    void successClearsTheCount() {
        LoginAttemptLimiter limiter = new LoginAttemptLimiter();
        for (int i = 0; i < 4; i++) {
            limiter.failure("priya");
        }
        limiter.success("priya");
        limiter.failure("priya");
        assertDoesNotThrow(() -> limiter.check("priya"));
    }
}
