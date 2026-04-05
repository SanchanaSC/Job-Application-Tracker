package com.example.job_application_tracker.controller;

import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.job_application_tracker.dto.request.JobRequest;
import com.example.job_application_tracker.dto.response.ApiResponse;
import com.example.job_application_tracker.dto.response.JobResponse;
import com.example.job_application_tracker.service.JobApplicationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/jobs")
@Validated
public class JobApplicationController {

    private final JobApplicationService jobService;

    public JobApplicationController(JobApplicationService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    public ApiResponse<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
        return new ApiResponse<>(true, "Job created successfully", jobService.createJob(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<JobResponse> updateJob(@PathVariable Long id, @Valid @RequestBody JobRequest request) {
        return new ApiResponse<>(true, "Job updated successfully", jobService.updateJob(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return new ApiResponse<>(true, "Job deleted successfully", null);
    }

    @GetMapping("/admin/all")
    public ApiResponse<List<JobResponse>> getAllJobsAdmin() {
        return new ApiResponse<>(true, "All jobs fetched", jobService.getAllJobsForAdmin());
    }

    @GetMapping
    public ApiResponse<List<JobResponse>> getAllJobs() {
        return new ApiResponse<>(true, "Jobs fetched successfully", jobService.getAllJobs());
    }

    @GetMapping("/{id}")
    public ApiResponse<JobResponse> getJobById(@PathVariable Long id) {
        return new ApiResponse<>(true, "Job fetched successfully", jobService.getJobById(id));
    }

    @GetMapping("/user/{userId}")
    public ApiResponse<List<JobResponse>> getJobsByUser(@PathVariable Long userId) {
        return new ApiResponse<>(true, "User jobs fetched successfully", jobService.getJobsByUser(userId));
    }

    @GetMapping("/status/{status}")
    public ApiResponse<List<JobResponse>> getJobsByStatus(@PathVariable String status) {
        return new ApiResponse<>(true, "Jobs filtered by status", jobService.getJobsByStatus(status));
    }

    @GetMapping("/search")
    public ApiResponse<List<JobResponse>> searchJobs(
            @RequestParam(required = false) String company,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sort) {
        return new ApiResponse<>(true, "Jobs fetched successfully", jobService.searchAndFilterJobs(company, status, sort));
    }
}
