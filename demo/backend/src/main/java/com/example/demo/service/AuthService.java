package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.Gender;
import com.example.demo.repository.RoleRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Регистрация и вход по JWT.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String ROLE_USER = "user";
    private static final long TOKEN_TTL_SECONDS = 86400; // должен совпадать с app.jwt.expiration-seconds

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Пользователь с таким email уже существует");
        }
        String nickname = req.nickname().trim();
        if (userRepository.existsByNicknameIgnoreCase(nickname)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Никнейм уже занят");
        }

        Role role = roleRepository.findByCode(ROLE_USER)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR, "Роль по умолчанию не найдена"));

        User user = new User();
        user.setRole(role);
        user.setEmail(req.email().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setNickname(nickname);
        user.setBirthDate(req.birthDate());
        if (req.gender() != null) {
            user.setGender(Gender.valueOf(req.gender()));
        }
        if (req.contact() != null && !req.contact().isBlank()) {
            user.setContact(req.contact().trim());
        }
        User saved = userRepository.save(user);

        return toResponse(saved, jwtService.issueToken(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Неверный email или пароль"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Неверный email или пароль");
        }
        if (user.isBlocked()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Пользователь заблокирован");
        }

        return toResponse(user, jwtService.issueToken(user));
    }

    private static AuthResponse toResponse(User user, String token) {
        return AuthResponse.bearer(
                token,
                TOKEN_TTL_SECONDS,
                user.getId(),
                user.getEmail(),
                user.getNickname(),
                user.getRole().getCode()
        );
    }
}
