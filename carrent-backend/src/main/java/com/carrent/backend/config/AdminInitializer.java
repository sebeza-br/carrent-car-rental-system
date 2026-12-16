package com.carrent.backend.config;

import com.carrent.backend.entity.Admin;
import com.carrent.backend.repository.AdminRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner createFirstAdmin(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            String email = System.getenv("ADMIN_EMAIL");
            String name = System.getenv("ADMIN_NAME");
            String password = System.getenv("ADMIN_PASSWORD");

            if (email == null || name == null || password == null) {
                System.out.println("Admin setup skipped: environment variables not configured.");
                return;
            }

            if (adminRepository.existsByEmailIgnoreCase(email)) {
                System.out.println("Admin account already exists.");
                return;
            }

            Admin admin = new Admin();
            admin.setEmail(email);
            admin.setFullName(name);
            admin.setPasswordHash(passwordEncoder.encode(password));
            admin.setCreatedAt(LocalDateTime.now());

            adminRepository.save(admin);

            System.out.println("First admin account created successfully.");
        };
    }
}
