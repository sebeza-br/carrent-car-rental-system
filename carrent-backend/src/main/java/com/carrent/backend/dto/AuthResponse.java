

package com.carrent.backend.dto;

public record AuthResponse(
        Long id,
        String name,
        String email,
        String role
) {
}

