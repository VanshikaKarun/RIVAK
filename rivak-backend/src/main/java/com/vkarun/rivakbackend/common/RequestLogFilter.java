package com.vkarun.rivakbackend.common;

import java.io.IOException;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Writes one line per request and gives each request a short id that appears on every log line
 * written while handling it, so one failure can be followed from start to end.
 * Never logs request bodies or headers that carry passwords or tokens.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE) // before security, so refused requests are recorded too
public class RequestLogFilter extends OncePerRequestFilter {

    public static final String REQUEST_ID = "requestId";
    public static final String USER = "user";

    private static final Logger log = LoggerFactory.getLogger(RequestLogFilter.class);

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return request.getRequestURI().startsWith("/actuator/"); // the host's health checks would flood the log
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = UUID.randomUUID().toString().substring(0, 8);
        MDC.put(REQUEST_ID, id);
        response.setHeader("X-Request-Id", id);
        long start = System.nanoTime();
        boolean finished = false;
        try {
            chain.doFilter(request, response);
            finished = true;
        } finally {
            int status = finished ? response.getStatus() : 500;
            long ms = (System.nanoTime() - start) / 1_000_000;
            String line = request.getMethod() + " " + request.getRequestURI() + " -> " + status + " (" + ms + " ms)";
            if (status == 403) {
                line += " origin=" + request.getHeader("Origin"); // a wrong RIVAK_CORS_ORIGINS shows up here
            }
            if (status >= 500) {
                log.warn(line);
            } else {
                log.info(line);
            }
            if (request.getQueryString() != null) {
                log.debug("query: {}", request.getQueryString());
            }
            MDC.remove(REQUEST_ID);
            MDC.remove(USER);
        }
    }
}
