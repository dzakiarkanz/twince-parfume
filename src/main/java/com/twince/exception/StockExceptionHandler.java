package com.twince.exception;

import java.util.Map;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class StockExceptionHandler {

    // Frontend membaca field "message" untuk ditampilkan ke pembeli
    @ExceptionHandler(InsufficientStockException.class)
    public ResponseEntity<Map<String, String>> handle(InsufficientStockException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalid(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Data pesanan tidak valid");
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }
}
