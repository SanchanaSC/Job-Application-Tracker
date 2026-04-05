package com.example.job_application_tracker.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.job_application_tracker.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    // custom method (useful later for login)
    Optional<User> findByEmail(String email);
}