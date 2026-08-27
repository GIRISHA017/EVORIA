package com.evoria.service;

import com.evoria.dto.response.AdminDashboardResponse;
import com.evoria.dto.response.OrganizerDashboardResponse;
import com.evoria.dto.response.UserDashboardResponse;

public interface DashboardService {

    AdminDashboardResponse getAdminDashboard();

    OrganizerDashboardResponse getOrganizerDashboard(Long organizerId);

    UserDashboardResponse getUserDashboard(Long userId);

}