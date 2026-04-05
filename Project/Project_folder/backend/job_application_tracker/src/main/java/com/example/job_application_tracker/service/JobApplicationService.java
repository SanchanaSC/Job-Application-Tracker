package com.example.job_application_tracker.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.job_application_tracker.dto.request.JobRequest;
import com.example.job_application_tracker.dto.response.DashboardResponse;
import com.example.job_application_tracker.dto.response.JobResponse;
import com.example.job_application_tracker.entity.JobApplication;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.exception.ResourceNotFoundException;
import com.example.job_application_tracker.repository.JobApplicationRepository;
import com.example.job_application_tracker.repository.UserRepository;

@Service
public class JobApplicationService {

    private final JobApplicationRepository jobRepository;
    private final UserRepository userRepository;

    // Constructor Injection
    public JobApplicationService(JobApplicationRepository jobRepository,
                                 UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    // ✅ Create Job Application
    // public JobResponse createJob(JobRequest request) {

    //     // Get User
    //     User user = userRepository.findById(request.getUserId())
    //             .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    //     // DTO → Entity
    //     JobApplication job = new JobApplication();
    //     job.setCompanyName(request.getCompanyName());
    //     job.setJobRole(request.getJobRole());
    //     job.setStatus(request.getStatus());
    //     job.setAppliedDate(request.getAppliedDate());
    //     job.setNotes(request.getNotes());
    //     job.setUser(user);

    //     // Save
    //     JobApplication savedJob = jobRepository.save(job);

    //     return mapToResponse(savedJob);
    // }

    public JobResponse createJob(JobRequest request) {

    // 🔐 Get logged-in user email from token
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    // 🔍 Find user from DB
    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // DTO → Entity
    JobApplication job = new JobApplication();
    job.setCompanyName(request.getCompanyName());
    job.setJobRole(request.getJobRole());
    job.setStatus(request.getStatus());
    job.setAppliedDate(request.getAppliedDate());
    job.setNotes(request.getNotes());
    job.setUser(user);

    // Save
    JobApplication savedJob = jobRepository.save(job);

    return mapToResponse(savedJob);
}
public JobResponse updateJob(Long id, JobRequest request) {

    // 🔍 Get existing job
    JobApplication job = jobRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

    // 🔐 Get logged-in user
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // 🚫 SECURITY CHECK (IMPORTANT)
    if (!job.getUser().getId().equals(user.getId())) {
        throw new RuntimeException("You are not allowed to update this job");
    }

    // ✏️ Update fields
    job.setCompanyName(request.getCompanyName());
    job.setJobRole(request.getJobRole());
    job.setStatus(request.getStatus());
    job.setAppliedDate(request.getAppliedDate());
    job.setNotes(request.getNotes());

    // 💾 Save updated job
    JobApplication updatedJob = jobRepository.save(job);

    return mapToResponse(updatedJob);
}
public void deleteJob(Long id) {

    // 🔍 Find job
    JobApplication job = jobRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

    // 🔐 Get logged-in user
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // 🚫 SECURITY CHECK
    if (!job.getUser().getId().equals(user.getId())) {
        throw new RuntimeException("You are not allowed to delete this job");
    }

    // ❌ Delete job
    jobRepository.delete(job);
}

    // ✅ Get All Jobs
   public List<JobResponse> getAllJobs() {

    // 🔐 Get logged-in user
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // 📄 Get only this user's jobs
    return jobRepository.findByUserId(user.getId())
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

    // ✅ Get Job By ID
    public JobResponse getJobById(Long id) {

        JobApplication job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        return mapToResponse(job);
    }

    // ✅ Get Jobs By User
    public List<JobResponse> getJobsByUser(Long userId) {

        return jobRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ✅ Get Jobs By Status
    public List<JobResponse> getJobsByStatus(String status) {

        return jobRepository.findByStatus(status)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 🔄 Mapping Method
    private JobResponse mapToResponse(JobApplication job) {

        JobResponse response = new JobResponse();
        response.setId(job.getId());
        response.setCompanyName(job.getCompanyName());
        response.setJobRole(job.getJobRole());
        response.setStatus(job.getStatus());
        response.setAppliedDate(job.getAppliedDate());
        response.setNotes(job.getNotes());
        response.setCreatedAt(job.getCreatedAt());
        response.setUpdatedAt(job.getUpdatedAt());

        if (job.getUser() != null) {
            response.setUserId(job.getUser().getId());
        }

        return response;
    }

    public DashboardResponse getDashboardStats() {

    // 🔐 Get logged-in user
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    Long userId = user.getId();

    // 📊 Count stats
    DashboardResponse stats = new DashboardResponse();

    stats.setTotal(jobRepository.countByUserId(userId));
    stats.setApplied(jobRepository.countByUserIdAndStatus(userId, "Applied"));
    stats.setInterview(jobRepository.countByUserIdAndStatus(userId, "Interview"));
    stats.setRejected(jobRepository.countByUserIdAndStatus(userId, "Rejected"));
    stats.setSelected(jobRepository.countByUserIdAndStatus(userId, "Selected"));

    return stats;
}

public DashboardResponse getAdminDashboardStats() {
    DashboardResponse stats = new DashboardResponse();
    stats.setTotal(jobRepository.count());
    stats.setApplied(jobRepository.countByStatus("Applied"));
    stats.setInterview(jobRepository.countByStatus("Interview"));
    stats.setRejected(jobRepository.countByStatus("Rejected"));
    stats.setSelected(jobRepository.countByStatus("Selected"));
    return stats;
}

public List<JobResponse> getAllJobsForAdmin() {
    return jobRepository.findAll().stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

public List<JobResponse> searchAndFilterJobs(String company, String status, String sort) {

    // 🔐 Get logged-in user
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    String email = authentication.getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    Long userId = user.getId();

    List<JobApplication> jobs;

    // 🔍 Search by company
    if (company != null && !company.isEmpty()) {
        jobs = jobRepository.findByUserIdAndCompanyNameContainingIgnoreCase(userId, company);
    }

    // 🔽 Filter by status
    else if (status != null && !status.isEmpty()) {
        jobs = jobRepository.findByUserIdAndStatus(userId, status);
    }

    // 🔽 Sort by date
    else if (sort != null && sort.equals("date")) {
        jobs = jobRepository.findByUserIdOrderByAppliedDateDesc(userId);
    }

    // 📄 Default → all jobs
    else {
        jobs = jobRepository.findByUserId(userId);
    }

    return jobs.stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}
}