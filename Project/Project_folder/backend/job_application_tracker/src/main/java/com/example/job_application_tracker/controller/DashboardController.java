package com.example.job_application_tracker.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.job_application_tracker.dto.response.ApiResponse;
import com.example.job_application_tracker.dto.response.DashboardResponse;
import com.example.job_application_tracker.service.JobApplicationService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final JobApplicationService jobService;

    public DashboardController(JobApplicationService jobService) {
        this.jobService = jobService;
    }

    // User: own stats
    @GetMapping("/stats")
    public ApiResponse<DashboardResponse> getStats() {
        return new ApiResponse<>(true, "Dashboard stats fetched", jobService.getDashboardStats());
    }

    // Admin: platform-wide stats
    @GetMapping("/admin-stats")
    public ApiResponse<DashboardResponse> getAdminStats() {
        return new ApiResponse<>(true, "Admin stats fetched", jobService.getAdminDashboardStats());
    }
}
