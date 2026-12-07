package com.example.demo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Вход: POST /auth/login.
 */
public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
) {}
