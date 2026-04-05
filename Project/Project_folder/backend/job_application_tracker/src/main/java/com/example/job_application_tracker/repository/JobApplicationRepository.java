package com.example.job_application_tracker.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.job_application_tracker.entity.JobApplication;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByUserId(Long userId);

    Page<JobApplication> findByUserId(Long userId, Pageable pageable);

    List<JobApplication> findByStatus(String status);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, String status);

    long countByStatus(String status);

    List<JobApplication> findByUserIdAndCompanyNameContainingIgnoreCase(Long userId, String companyName);

    List<JobApplication> findByUserIdAndStatus(Long userId, String status);

    List<JobApplication> findByUserIdOrderByAppliedDateDesc(Long userId);
}
