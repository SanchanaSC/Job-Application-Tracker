package com.example.job_application_tracker.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class JobResponse {

    private Long id;
    private String companyName;
    private String jobRole;
    private String status;
    private LocalDate appliedDate;
    private String notes;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
