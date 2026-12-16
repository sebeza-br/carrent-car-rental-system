
package com.carrent.backend.dto;

public record RegisterRequest(
        String firstName,
        String lastName,
        String email,
        String licenseNumber,
        String phone,
        String password
) {
}
