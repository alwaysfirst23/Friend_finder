package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Отклик на мероприятие: POST /apply.
 * Контакт обязателен в формате @telegram.
 */
public record ApplyRequest(
        @NotNull Long eventId,
        @NotNull Long userId,
        @NotBlank @Size(max = 500) String message,
        @NotBlank
        @Size(max = 64)
        @Pattern(
                regexp = "^@[A-Za-z0-9_]{5,32}$",
                message = "Контакт должен быть в формате @telegram (например, @username)"
        )
        String contact
) {}
