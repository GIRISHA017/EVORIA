package com.evoria.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.response.AdminDashboardResponse;
import com.evoria.dto.response.OrganizerDashboardResponse;
import com.evoria.dto.response.UserDashboardResponse;
import com.evoria.service.DashboardService;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminDashboardResponse getAdminDashboard() {
        return dashboardService.getAdminDashboard();
    }

    @GetMapping("/organizer/{organizerId}")
    @PreAuthorize("hasRole('ORGANIZER')")
    public OrganizerDashboardResponse getOrganizerDashboard(
            @PathVariable Long organizerId) {

        return dashboardService.getOrganizerDashboard(organizerId);
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('USER')")
    public UserDashboardResponse getUserDashboard(
            @PathVariable Long userId) {

        return dashboardService.getUserDashboard(userId);
    }
}