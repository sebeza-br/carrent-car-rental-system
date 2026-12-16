package com.carrent.backend.service;

import com.carrent.backend.dto.AuthResponse;
import com.carrent.backend.dto.LoginRequest;
import com.carrent.backend.entity.Admin;
import com.carrent.backend.repository.AdminRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse login(LoginRequest request) {

        Admin admin = adminRepository
                .findByEmailIgnoreCase(request.email())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.password(),
                admin.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        return new AuthResponse(
                admin.getId(),
                admin.getFullName(),
                admin.getEmail(),
                "admin"
        );
    }
}