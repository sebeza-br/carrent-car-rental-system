
package com.carrent.backend.dto;

public record LoginRequest(
        String email,
        String password
) {
}

