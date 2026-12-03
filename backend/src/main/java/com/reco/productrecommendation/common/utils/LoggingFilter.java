package com.reco.productrecommendation.common.utils;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class LoggingFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(LoggingFilter.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final List<Pattern> SUSPICIOUS_PATTERNS = List.of(
            Pattern.compile("(?i)(union\\s+select|drop\\s+table|or\\s+1=1|sleep\\s*\\()"),
            Pattern.compile("(?i)(<script|javascript:|eval\\()"),
            Pattern.compile("(?i)(\\.\\./)"),
            Pattern.compile("(?i)(\\.\\.\\\\/)") );

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        final long startTime = System.currentTimeMillis();
        final String method = request.getMethod();
        final String path = request.getRequestURI();
        final String query = request.getQueryString();
        final String clientIp = request.getRemoteAddr();

        try {
            filterChain.doFilter(request, response);
        } finally {
            final long duration = System.currentTimeMillis() - startTime;
            final int status = response.getStatus();
            final String timestamp = LocalDateTime.now().format(DATE_FORMATTER);

            if (status >= 400) {
                log.warn("[{}] {} {} -> {} ({} ms, ip={})", timestamp, method, path, status, duration, clientIp);
            } else {
                log.info("[{}] {} {} -> {} ({} ms, ip={})", timestamp, method, path, status, duration, clientIp);
            }

            final String suspiciousInput = (query == null ? "" : query) + " " + request.getHeader("User-Agent");
            if (SUSPICIOUS_PATTERNS.stream().anyMatch(pattern -> pattern.matcher(suspiciousInput).find())) {
                log.warn("Suspicious request pattern detected: method={}, path={}, query={}, ip={}, userAgent={}",
                        method, path, query, clientIp, request.getHeader("User-Agent"));
            }
        }
    }
}
