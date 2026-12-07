package com.example.demo.controller;

import com.example.demo.dto.EventFeedItemDto;
import com.example.demo.dto.OwnProfileDto;
import com.example.demo.dto.PublicProfileDto;
import com.example.demo.dto.UpdateProfileRequest;
import com.example.demo.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public PublicProfileDto getPublicProfile(@PathVariable Long id) {
        return userService.getPublicProfile(id);
    }

    @GetMapping("/{id}/events")
    public Page<EventFeedItemDto> getUserEvents(
            @PathVariable Long id,
            @PageableDefault(size = 20, sort = "startsAt", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return userService.getUserEvents(id, pageable);
    }

    @GetMapping("/me")
    public OwnProfileDto getMe(@AuthenticationPrincipal Jwt jwt) {
        return userService.getOwnProfile(userId(jwt));
    }

    @PatchMapping("/me")
    public OwnProfileDto updateMe(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return userService.updateOwnProfile(userId(jwt), request);
    }

    /** id пользователя из subject валидного JWT (защита от null-принципиала). */
    private static Long userId(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Требуется авторизация");
        }
        return Long.valueOf(jwt.getSubject());
    }
}
