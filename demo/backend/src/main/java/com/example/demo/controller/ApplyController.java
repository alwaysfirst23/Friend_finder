package com.example.demo.controller;

import com.example.demo.dto.ApplicationDto;
import com.example.demo.dto.ApplyRequest;
import com.example.demo.dto.CreateApplicationRequest;
import com.example.demo.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * API отправки отклика с контактом @telegram (POST /apply).
 */
@RestController
@RequiredArgsConstructor
public class ApplyController {

    private final EventService eventService;

    @PostMapping("/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationDto apply(@Valid @RequestBody ApplyRequest request) {
        return eventService.applyToEvent(
                request.eventId(),
                new CreateApplicationRequest(request.userId(), request.message(), request.contact())
        );
    }
}
