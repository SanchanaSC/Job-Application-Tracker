package com.example.job_application_tracker.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.job_application_tracker.dto.request.LoginRequest;
import com.example.job_application_tracker.dto.request.UserRequest;
import com.example.job_application_tracker.dto.response.ApiResponse;
import com.example.job_application_tracker.dto.response.AuthResponse;
import com.example.job_application_tracker.dto.response.UserResponse;
import com.example.job_application_tracker.service.AuthService;
import com.example.job_application_tracker.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    public AuthController(AuthService authService, UserService userService) {
        this.authService = authService;
        this.userService = userService;
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return new ApiResponse<>(true, "Login successful", authService.login(request));
    }

    @PostMapping("/register")
    public ApiResponse<UserResponse> register(@Valid @RequestBody UserRequest request) {
        return new ApiResponse<>(true, "User registered successfully", userService.createUser(request));
    }
}
