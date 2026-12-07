package com.example.demo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Регистрация: POST /auth/register.
 */
public record RegisterRequest(
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 6, max = 72) String password,
        @NotBlank @Size(max = 50) String nickname,
        @NotNull LocalDate birthDate,
        @Pattern(regexp = "male|female", message = "Пол должен быть male или female")
        String gender,
        @Size(max = 64) String contact
) {}
