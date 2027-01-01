package com.vkarun.rivakbackend.user;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.vkarun.rivakbackend.common.ApiException;

/**
 * Blocks guessing: after 5 failed logins for a username within 15 minutes, further
 * attempts are refused until the window passes. In memory, so it resets on restart
 * and is per server instance, which is enough for a single-shop deployment.
 */
@Component
public class LoginAttemptLimiter {

    private static final int MAX_FAILURES = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private final Map<String, Deque<Instant>> failures = new ConcurrentHashMap<>();

    public void check(String username) {
        Deque<Instant> q = failures.get(username);
        if (q == null) {
            return;
        }
        synchronized (q) {
            prune(q);
            if (q.size() >= MAX_FAILURES) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                        "Too many failed attempts. Please wait a few minutes and try again.");
            }
        }
    }

    public void failure(String username) {
        Deque<Instant> q = failures.computeIfAbsent(username, k -> new ArrayDeque<>());
        synchronized (q) {
            prune(q);
            q.addLast(Instant.now());
        }
    }

    public void success(String username) {
        failures.remove(username);
    }

    private static void prune(Deque<Instant> q) {
        Instant cutoff = Instant.now().minus(WINDOW);
        while (!q.isEmpty() && q.peekFirst().isBefore(cutoff)) {
            q.removeFirst();
        }
    }
}
