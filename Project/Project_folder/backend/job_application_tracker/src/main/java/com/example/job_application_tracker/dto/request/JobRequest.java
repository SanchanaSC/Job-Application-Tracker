package com.example.job_application_tracker.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class JobRequest {

    @NotBlank(message = "Company name is required")
    private String companyName;

    @NotBlank(message = "Job role is required")
    private String jobRole;

    @NotNull(message = "Status is required")
    @Pattern(regexp = "Applied|Interview|Rejected|Selected", message = "Status must be Applied, Interview, Rejected or Selected")
    private String status;

    @NotNull(message = "Applied date is required")
    private LocalDate appliedDate;

    private String notes;
}
