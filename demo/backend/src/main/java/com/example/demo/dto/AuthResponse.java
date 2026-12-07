package com.example.demo.dto;

/**
 * Ответ на регистрацию/вход: токен + базовые данные пользователя.
 */
public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        Long userId,
        String email,
        String nickname,
        String role
) {
    public static AuthResponse bearer(String token, long expiresIn, Long userId,
                                      String email, String nickname, String role) {
        return new AuthResponse(token, "Bearer", expiresIn, userId, email, nickname, role);
    }
}
