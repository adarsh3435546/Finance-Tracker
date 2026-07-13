package com.adarsh.financetracker.controller;

import com.adarsh.financetracker.dto.response.DashboardResponse;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    public DashboardController(DashboardService dashboardService, UserRepository userRepository) {
        this.dashboardService = dashboardService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard(Authentication authentication) {
        Long userId = getUserId(authentication);
        DashboardResponse dashboardResponse = dashboardService.getDashboard(userId);
        return ResponseEntity.ok(dashboardResponse);
    }

}