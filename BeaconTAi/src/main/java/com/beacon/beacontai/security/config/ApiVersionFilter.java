package com.beacon.beacontai.security.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Component
public class ApiVersionFilter extends OncePerRequestFilter {

    // Define the exact endpoints or path patterns that DO NOT need a version
    private static final List<String> EXEMPT_PATHS = List.of(
            "/api/v1/ai/teacher/wakeup"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Check if the current API is in the exemption list
        boolean isExempt = EXEMPT_PATHS.stream().anyMatch(path::startsWith);

        if (isExempt) {
            // Bypass version validation and proceed normally
            filterChain.doFilter(request, response);
            return;
        }

        // --- Your existing global version logic goes here ---
        // Example: Validate if path contains "/v1/" or rewrite the URL
        if (!path.contains("/v1/")) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("Error: API Version is required.");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
