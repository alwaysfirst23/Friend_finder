package com.example.demo.exception;

import jakarta.persistence.PersistenceException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDbError(DataIntegrityViolationException ex) {
        String message = humanReadableDbError(ex.getMostSpecificCause());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", message, "message", message));
    }

    /**
     * Переводит ошибки БД на понятный пользователю текст:
     * 23505 (дубликат уникального ключа) и 23503/23514 (нарушение ссылок/проверок).
     */
    private String humanReadableDbError(Throwable cause) {
        SQLException sql = findSqlException(cause);
        if (sql == null) {
            return "Нарушение ограничения целостности данных";
        }
        String state = sql.getSQLState();
        String detail = sql.getMessage() != null ? sql.getMessage() : "";
        if ("23505".equals(state)) {
            if (detail.contains("uq_applications_event_user")) {
                return "Вы уже подали заявку на это мероприятие";
            }
            return "Такая запись уже существует";
        }
        if ("23503".equals(state)) {
            return "Связанная запись не найдена";
        }
        if ("23514".equals(state)) {
            return "Значение не проходит проверку ограничений";
        }
        return detail.split("\n")[0];
    }

    /**
     * Ошибки валидации DTO (@Valid): например, контакт не в формате @telegram.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> fields.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        String message = fields.isEmpty()
                ? "Некорректные параметры запроса"
                : fields.values().iterator().next();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", message, "message", message, "fields", fields));
    }

    /**
     * Бизнес-ошибки сервиса (404/409 и т.п.) — фронт читает поле message.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleStatus(ResponseStatusException ex) {
        String message = ex.getReason() != null ? ex.getReason() : ex.getMessage();
        return ResponseEntity.status(ex.getStatusCode())
                .body(Map.of("error", message, "message", message));
    }

    /**
     * Ошибки БД, поднятые триггерами (RAISE EXCEPTION, SQLState класса P):
     * возвращаем 400 с текстом триггера, а не 500.
     */
    @ExceptionHandler({PersistenceException.class, org.springframework.orm.jpa.JpaSystemException.class})
    public ResponseEntity<Map<String, String>> handleJpa(RuntimeException ex) {
        SQLException sql = findSqlException(ex);
        if (sql != null && sql.getSQLState() != null && sql.getSQLState().startsWith("P")) {
            String message = sql.getMessage() != null
                    ? sql.getMessage().split("\n")[0]
                    : "Ошибка проверки данных в базе";
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", message, "message", message));
        }
        String message = "Внутренняя ошибка базы данных";
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", message, "message", message));
    }

    private SQLException findSqlException(Throwable ex) {
        Throwable current = ex;
        while (current != null) {
            if (current instanceof SQLException sql) {
                return sql;
            }
            current = current.getCause();
        }
        return null;
    }
}
