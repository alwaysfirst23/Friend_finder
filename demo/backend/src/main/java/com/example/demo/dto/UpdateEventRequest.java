package com.example.demo.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;

public record UpdateEventRequest(
        @NotBlank @Size(max = 150) String title,
        @NotBlank @Size(max = 255) String description,
        @NotNull @Future OffsetDateTime startsAt,
        @NotBlank @Size(max = 255) String address,
        @Min(0) @Max(100) Short minAge,
        String genderRestriction,
        @NotNull Short categoryId,
        @NotBlank String typeCode,
        @Min(1) Short maxParticipants
) {}
