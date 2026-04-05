package com.example.job_application_tracker.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.job_application_tracker.dto.request.UserRequest;
import com.example.job_application_tracker.dto.response.ApiResponse;
import com.example.job_application_tracker.dto.response.UserResponse;
import com.example.job_application_tracker.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public ApiResponse<UserResponse> createUser(@RequestBody UserRequest request) {
        return new ApiResponse<>(true, "User created successfully", userService.createUser(request));
    }

    @GetMapping
    public ApiResponse<List<UserResponse>> getAllUsers() {
        return new ApiResponse<>(true, "Users fetched successfully", userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ApiResponse<UserResponse> getUserById(@PathVariable Long id) {
        return new ApiResponse<>(true, "User fetched successfully", userService.getUserById(id));
    }

    // Logged-in user: get own profile
    @GetMapping("/me")
    public ApiResponse<UserResponse> getMyProfile(java.security.Principal principal) {
        return new ApiResponse<>(true, "Profile fetched", userService.getMyProfile(principal.getName()));
    }

    // Logged-in user: update own name / password
    @PutMapping("/me")
    public ApiResponse<UserResponse> updateMyProfile(
            java.security.Principal principal,
            @RequestBody UserRequest request) {
        return new ApiResponse<>(true, "Profile updated", userService.updateMyProfile(principal.getName(), request));
    }

    @PutMapping("/{id}/role")
    public ApiResponse<UserResponse> updateRole(@PathVariable Long id, @RequestParam String role) {
        return new ApiResponse<>(true, "Role updated successfully", userService.updateUserRole(id, role));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return new ApiResponse<>(true, "User deleted successfully", null);
    }
}
