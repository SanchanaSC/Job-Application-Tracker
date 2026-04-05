package com.example.job_application_tracker.dto.response;

import lombok.Data;

@Data
public class DashboardResponse {

    private long total;
    private long applied;
    private long interview;
    private long rejected;
    private long selected;
}