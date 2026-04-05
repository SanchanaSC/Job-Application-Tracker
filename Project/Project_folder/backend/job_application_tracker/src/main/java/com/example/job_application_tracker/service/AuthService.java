package com.example.job_application_tracker.service;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.job_application_tracker.dto.request.LoginRequest;
import com.example.job_application_tracker.dto.response.AuthResponse;
import com.example.job_application_tracker.entity.User;
import com.example.job_application_tracker.repository.UserRepository;
import com.example.job_application_tracker.security.JwtUtil;


@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, JwtUtil jwtUtil, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    // ✅ Login Method
    public AuthResponse login(LoginRequest request) {

        // 🔍 Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        // 🔑 Check password (plain text for now)
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        // 🎯 Generate JWT token
       // String token = jwtUtil.generateToken(user.getEmail());
       String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

        return new AuthResponse(token, user.getRole());
    }
}