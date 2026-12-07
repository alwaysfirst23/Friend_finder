package com.example.demo.controller;

import com.example.demo.dto.ApplicationDto;
import com.example.demo.dto.CreateApplicationRequest;
import com.example.demo.exception.GlobalExceptionHandler;
import com.example.demo.service.EventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.OffsetDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Контракт POST /apply — API отправки отклика с контактом @telegram.
 */
class ApplyControllerTest {

    private EventService eventService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        eventService = mock(EventService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new ApplyController(eventService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private static ApplicationDto applicationDto() {
        return new ApplicationDto(7L, 3L, 2L, "vasya",
                "Хочу присоединиться!", "@vasya_tg", "pending",
                OffsetDateTime.now(), null);
    }

    @Test
    void applyWithTelegramContactReturns201() throws Exception {
        when(eventService.applyToEvent(eq(3L), any(CreateApplicationRequest.class)))
                .thenReturn(applicationDto());

        mockMvc.perform(post("/apply")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "eventId": 3,
                                  "userId": 2,
                                  "message": "Хочу присоединиться!",
                                  "contact": "@vasya_tg"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.eventId").value(3))
                .andExpect(jsonPath("$.contact").value("@vasya_tg"))
                .andExpect(jsonPath("$.status").value("pending"));

        verify(eventService).applyToEvent(eq(3L),
                eq(new CreateApplicationRequest(2L, "Хочу присоединиться!", "@vasya_tg")));
    }

    @Test
    void applyWithInvalidContactReturns400WithMessage() throws Exception {
        mockMvc.perform(post("/apply")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "eventId": 3,
                                  "userId": 2,
                                  "message": "Привет",
                                  "contact": "telegram.com/vasya"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").isNotEmpty());

        org.mockito.Mockito.verifyNoInteractions(eventService);
    }

    @Test
    void applyWithoutContactReturns400() throws Exception {
        mockMvc.perform(post("/apply")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"eventId": 3, "userId": 2, "message": "Привет"}
                                """))
                .andExpect(status().isBadRequest());

        org.mockito.Mockito.verifyNoInteractions(eventService);
    }

    @Test
    void applyWithShortTelegramHandleReturns400() throws Exception {
        mockMvc.perform(post("/apply")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "eventId": 3,
                                  "userId": 2,
                                  "message": "Привет",
                                  "contact": "@ab"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("@telegram")));

        org.mockito.Mockito.verifyNoInteractions(eventService);
    }
}
