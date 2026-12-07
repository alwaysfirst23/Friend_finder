package com.example.demo.controller;

import com.example.demo.dto.EventFeedItemDto;
import com.example.demo.exception.GlobalExceptionHandler;
import com.example.demo.service.EventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableHandlerMethodArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.OffsetDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Контракт GET /events — фильтрация событий по дате и категории.
 */
class EventFeedFilterTest {

    private EventService eventService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        eventService = mock(EventService.class);
        mockMvc = MockMvcBuilders.standaloneSetup(new EventController(eventService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new PageableHandlerMethodArgumentResolver())
                .build();
    }

    private static Page<EventFeedItemDto> emptyPage() {
        return new PageImpl<>(List.of(), PageRequest.of(0, 20), 0);
    }

    @Test
    void filterByDateAndCategoryPassesParamsToService() throws Exception {
        when(eventService.getEventsFeed(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(emptyPage());

        mockMvc.perform(get("/events")
                        .param("categoryId", "5")
                        .param("dateFrom", "2026-12-01T00:00:00Z")
                        .param("dateTo", "2026-12-31T23:59:59Z"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        verify(eventService).getEventsFeed(
                argThat(cats -> cats.equals(List.of((short) 5))),
                isNull(),
                argThat(d -> d.equals(OffsetDateTime.parse("2026-12-01T00:00:00Z"))),
                argThat(d -> d.equals(OffsetDateTime.parse("2026-12-31T23:59:59Z"))),
                isNull(), any(Pageable.class));
    }

    @Test
    void multipleCategoriesAreMergedForOrFilter() throws Exception {
        when(eventService.getEventsFeed(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(emptyPage());

        // FR-04/BR-03: categoryId + повторяющиеся categoryIds объединяются в один список
        mockMvc.perform(get("/events")
                        .param("categoryId", "1")
                        .param("categoryIds", "5")
                        .param("categoryIds", "6"))
                .andExpect(status().isOk());

        verify(eventService).getEventsFeed(
                argThat(cats -> cats.equals(List.of((short) 1, (short) 5, (short) 6))),
                isNull(), isNull(), isNull(), isNull(), any(Pageable.class));
    }

    @Test
    void noCategoriesMeansEmptyListNotNull() throws Exception {
        when(eventService.getEventsFeed(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(emptyPage());

        mockMvc.perform(get("/events")).andExpect(status().isOk());

        verify(eventService).getEventsFeed(
                eq(List.of()), isNull(), isNull(), isNull(), isNull(), any(Pageable.class));
    }

    @Test
    void defaultSortIncludesCreatedAtTieBreaker() throws Exception {
        when(eventService.getEventsFeed(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(emptyPage());

        mockMvc.perform(get("/events")).andExpect(status().isOk());

        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        verify(eventService).getEventsFeed(any(), any(), any(), any(), any(), pageable.capture());

        // FR-02/BR-06: сначала startsAt, при равенстве — createdAt
        assertThat(pageable.getValue().getSort().stream().map(s -> s.getProperty()).toList())
                .containsExactly("startsAt", "createdAt");
    }

    @Test
    void filterWithoutParamsReturnsAllEvents() throws Exception {
        EventFeedItemDto event = new EventFeedItemDto(
                1L, "Прогулка", "Описание", (short) 1, "Природа",
                "walk", "Прогулка", OffsetDateTime.now().plusDays(1),
                "ул. Ленина, 1", null, "any", 2L, "author", 3);
        when(eventService.getEventsFeed(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));

        mockMvc.perform(get("/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Прогулка"));
    }

    @Test
    void invalidDateReturns400() throws Exception {
        mockMvc.perform(get("/events").param("dateFrom", "not-a-date"))
                .andExpect(status().isBadRequest());
    }
}
